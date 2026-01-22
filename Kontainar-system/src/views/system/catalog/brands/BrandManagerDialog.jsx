import { useState, useEffect, useRef } from 'react';
import {
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Box,
  IconButton,
  Avatar,
  Button,
} from '@mui/material';
import {
  DeleteOutline as DeleteIcon,
  CloudUpload as CloudUploadIcon,
  Upload as UploadIcon,
} from '@mui/icons-material';
import { useTheme, alpha } from '@mui/material/styles';
import AddModal from '../../../../components/shared/AddModal';
import brandsAPI from '../../../../api/system/brands';

const BrandManagerDialog = ({ open, onClose, onBrandAdded }) => {
  const theme = useTheme();
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    logo: '',
    logoFile: null,
    status: 'Active',
  });

  // عند فتح dialog، افتح dialog الإضافة تلقائياً
  useEffect(() => {
    if (open) {
      setFormData({
        name: '',
        nameEn: '',
        logo: '',
        logoFile: null,
        status: 'Active',
      });
      // فتح dialog الإضافة بعد لحظة قصيرة لضمان عدم تعارض Focus
      setTimeout(() => {
        setOpenAddDialog(true);
      }, 100);
    }
  }, [open]);

  // معالجة رفع صورة الشعار
  const handleLogoUpload = (file) => {
    if (!file.type.startsWith('image/')) {
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return;
    }

    // حفظ الملف الأصلي للإرسال
    setFormData((prev) => ({
      ...prev,
      logoFile: file,
    }));

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64String = e.target.result;
      setFormData((prev) => ({
        ...prev,
        logo: base64String, // للعرض فقط
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      return;
    }

    setLoading(true);

    try {
      // تحضير البيانات للإرسال إلى API
      const brandData = {
        name: formData.name,
        name_en: formData.nameEn || null,
        logo: formData.logo || null, // Send Base64 string (or existing URL)
        enabled: formData.status === 'Active',
      };

      // إرسال البيانات إلى API
      const response = await brandsAPI.create(brandData);

      if (response.success) {
        const newBrand = response.data;

        // إرسال event لتحديث القوائم
        window.dispatchEvent(new CustomEvent('brandsUpdated', { detail: newBrand }));

        setOpenAddDialog(false);

        // استدعاء callback
        if (onBrandAdded) {
          onBrandAdded({
            id: newBrand.id,
            name: newBrand.name,
            nameEn: newBrand.name_en || '',
          });
        }

        // إغلاق dialog الرئيسي بعد لحظة
        setTimeout(() => {
          if (onClose) {
            onClose();
          }
        }, 500);
      } else {
        console.error('Error creating brand:', response.message);
      }
    } catch (error) {
      console.error('Error saving brand:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Add Brand Dialog */}
      <AddModal
        open={openAddDialog}
        onClose={() => {
          setOpenAddDialog(false);
          if (onClose) {
            onClose();
          }
        }}
        onSave={handleSave}
        loading={loading}
        titleAr="إضافة علامة تجارية جديدة"
        titleEn="Add New Brand"
        maxWidth="md"
      >
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* Logo Upload */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              صورة الشعار
            </Typography>
            {formData.logo ? (
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  maxWidth: 200,
                  width: '100%',
                  mb: 2,
                }}
              >
                <Box
                  component="img"
                  src={formData.logo}
                  alt="الشعار"
                  sx={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: 150,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    objectFit: 'contain',
                  }}
                />
                <IconButton
                  color="error"
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    bgcolor: alpha(theme.palette.background.paper, 0.9),
                    '&:hover': {
                      bgcolor: theme.palette.background.paper,
                    },
                  }}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, logo: '', logoFile: null }));
                  }}
                >
                  <DeleteIcon />
                </IconButton>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  onClick={() => {
                    fileInputRef.current?.click();
                  }}
                  sx={{ mt: 2 }}
                >
                  تغيير الصورة
                </Button>
              </Box>
            ) : (
              <Box
                sx={{
                  textAlign: 'center',
                  py: 3,
                  px: 2,
                  border: 2,
                  borderStyle: 'dashed',
                  borderRadius: 2,
                  borderColor: alpha(theme.palette.primary.main, 0.5),
                  maxWidth: 300,
                  width: '100%',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                  },
                }}
                onClick={() => {
                  fileInputRef.current?.click();
                }}
              >
                <CloudUploadIcon sx={{ fontSize: 48, mb: 2, color: 'primary.main' }} />
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  اسحب وأفلت الصورة هنا أو انقر للتصفح
                </Typography>
                <Button variant="contained" size="small" startIcon={<UploadIcon />}>
                  رفع الصورة
                </Button>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                  الصيغ المدعومة: JPG, PNG, WEBP (حد أقصى 5MB)
                </Typography>
              </Box>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleLogoUpload(file);
                }
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="اسم العلامة التجارية"
              placeholder="أدخل اسم العلامة التجارية"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Brand Name (English)"
              placeholder="Enter brand name in English"
              value={formData.nameEn}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <FormControl fullWidth>
              <InputLabel>الحالة</InputLabel>
              <Select
                label="الحالة"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <MenuItem value="Active">نشط</MenuItem>
                <MenuItem value="Inactive">غير نشط</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </AddModal>
    </>
  );
};

export default BrandManagerDialog;
