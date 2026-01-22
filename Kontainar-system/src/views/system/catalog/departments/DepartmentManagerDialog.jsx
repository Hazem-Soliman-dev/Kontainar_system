import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Box,
  Button,
  IconButton,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Upload as UploadIcon,
  DeleteOutline as DeleteIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import AddModal from '../../../../components/shared/AddModal';
import departmentsAPI from '../../../../api/system/departments';
import storeTypesAPI from '../../../../api/system/storeTypes';

const DepartmentManagerDialog = ({
  open,
  onClose,
  onDepartmentAdded,
  mode = 'main', // 'main' or 'sub'
  parentDepartmentId = null,
  storeType = null, // نوع المتجر (bags, accessories, electronics, shisha_vape)
}) => {
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    description: '',
    descriptionEn: '',
    parentDepartment: mode === 'sub' ? parentDepartmentId : '',
    storeType: mode === 'main' && storeType ? storeType : '', // نوع المتجر للقسم الرئيسي
    status: 'active',
    displayOrder: 0,
    image: '', // صورة القسم
    imageFile: null, // ملف الصورة الأصلي
    seoKeywords: '', // كلمات SEO
    metaTagKeywords: '', // كلمات الميتا تاج
    metaKeywords: '', // الكلمات الدليلية
  });
  const [storeTypesList, setStoreTypesList] = useState([]);

  // معالجة رفع الصورة
  // معالجة رفع الصورة
  const handleImageUpload = (file) => {
    // التحقق من نوع الملف
    if (!file.type.startsWith('image/')) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار ملف صورة صحيح',
        severity: 'error',
      });
      return;
    }

    // حفظ الملف الأصلي للإرسال
    setFormData((prev) => ({
      ...prev,
      imageFile: file,
    }));

    // التحقق من حجم الملف (100MB)
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      setSnackbar({
        open: true,
        message: 'حجم الصورة كبير جداً. الحد الأقصى هو 100MB',
        severity: 'error',
      });
      return;
    }

    // قراءة الملف للعرض فقط (Preview)
    const reader = new FileReader();
    reader.onload = (e) => {
      setFormData((prev) => ({
        ...prev,
        image: e.target.result, // للعرض فقط
      }));
      setSnackbar({
        open: true,
        message: 'تم اختيار الصورة بنجاح',
        severity: 'success',
      });
    };
    reader.onerror = () => {
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء قراءة الصورة',
        severity: 'error',
      });
    };
    reader.readAsDataURL(file);
  };

  // تحميل أنواع المتاجر من API
  useEffect(() => {
    const loadStoreTypes = async () => {
      try {
        const response = await storeTypesAPI.getAll();
        let storeTypes = [];
        if (Array.isArray(response)) {
          storeTypes = response;
        } else if (response.success && response.data) {
          storeTypes = Array.isArray(response.data) ? response.data : response.data.data || [];
        } else if (response.data && Array.isArray(response.data)) {
          storeTypes = response.data;
        }
        setStoreTypesList(storeTypes);
      } catch {
        // Error loading store types
        setStoreTypesList([]);
      }
    };

    if (open && mode === 'main') {
      loadStoreTypes();
    }
  }, [open, mode]);

  // عند فتح dialog، افتح dialog الإضافة تلقائياً
  useEffect(() => {
    if (open) {
      // تحويل storeType من id إلى code إذا لزم الأمر
      let storeTypeValue = '';
      if (mode === 'main' && storeType && storeTypesList.length > 0) {
        // إذا كانت القيمة رقم (store_type_id)، ابحث عن code المقابل
        const storeTypeObj = storeTypesList.find(
          (st) =>
            st.id === parseInt(storeType) ||
            String(st.id) === String(storeType) ||
            st.code === storeType,
        );
        if (storeTypeObj) {
          storeTypeValue = storeTypeObj.code;
        } else if (storeTypesList.some((st) => st.code === storeType)) {
          // إذا كانت القيمة code بالفعل
          storeTypeValue = storeType;
        }
      }

      setFormData({
        name: '',
        nameEn: '',
        description: '',
        descriptionEn: '',
        parentDepartment: mode === 'sub' ? parentDepartmentId : '',
        storeType: storeTypeValue,
        status: 'active',
        displayOrder: 0,
        image: '',
        imageFile: null,
        seoKeywords: '',
        metaTagKeywords: '',
        metaKeywords: '',
      });
      // فتح dialog الإضافة بعد لحظة قصيرة لضمان عدم تعارض Focus
      setTimeout(() => {
        setOpenAddDialog(true);
      }, 100);
    }
  }, [open, mode, parentDepartmentId, storeType, storeTypesList]);

  const handleSave = async () => {
    // التحقق من اسم القسم (مطلوب)
    if (!formData.name || !formData.name.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم القسم بالعربية',
        severity: 'error',
      });
      return;
    }

    // التحقق من اختيار نوع المتجر للقسم الرئيسي
    if (mode === 'main' && !formData.storeType) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار نوع المتجر للقسم الرئيسي',
        severity: 'error',
      });
      return;
    }

    setLoading(true);

    try {
      let storeTypeId = null;

      if (mode === 'main') {
        // 1. التأكد أولاً إن المصفوفة فيها بيانات
        if (!storeTypesList || storeTypesList.length === 0) {
          setSnackbar({
            open: true,
            message: 'خطأ: لم يتم تحميل أنواع المتاجر، يرجى تحديث الصفحة',
            severity: 'error',
          });
          setLoading(false);
          return;
        }

        // 2. البحث باستخدام مقارنة مرنة (==) لتجنب مشاكل الـ String والـ Number
        const storeTypeObj = storeTypesList.find(
          (st) =>
            String(st.code) === String(formData.storeType) ||
            String(st.id) === String(formData.storeType),
        );

        if (!storeTypeObj) {
          setSnackbar({
            open: true,
            message: 'نوع المتجر المحدد غير صالح، يرجى إعادة الاختيار',
            severity: 'error',
          });
          setLoading(false);
          return;
        }

        storeTypeId = storeTypeObj.id;
      }

      // تحضير البيانات للإرسال إلى API باستخدام FormData
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name.trim());
      formDataToSend.append('type', mode === 'sub' ? 'sub' : 'main');
      formDataToSend.append('enabled', formData.status === 'active' ? '1' : '0');
      formDataToSend.append('sort_order', parseInt(formData.displayOrder) || 0);

      // الحقول الاختيارية
      if (formData.nameEn?.trim()) formDataToSend.append('name_en', formData.nameEn.trim());
      if (formData.description?.trim())
        formDataToSend.append('description', formData.description.trim());
      if (formData.descriptionEn?.trim())
        formDataToSend.append('description_en', formData.descriptionEn.trim());

      // توليد code
      let generatedCode = '';
      if (formData.nameEn && formData.nameEn.trim()) {
        generatedCode = formData.nameEn
          .toLowerCase()
          .trim()
          .replace(/\s+/g, '_')
          .replace(/[^a-z0-9_]/g, '');
      }
      if (!generatedCode || generatedCode.length === 0) {
        generatedCode = formData.name
          .toLowerCase()
          .trim()
          .replace(/\s+/g, '_')
          .replace(/[^a-z0-9_]/g, '');
      }
      if (!generatedCode || generatedCode.length === 0) {
        generatedCode = 'dept_' + Math.random().toString(36).substring(2, 12);
      }
      formDataToSend.append('code', generatedCode);

      // Parent ID
      if (mode === 'sub' && formData.parentDepartment) {
        formDataToSend.append('parent_id', parseInt(formData.parentDepartment));
      }

      // Store Type ID
      if (mode === 'main' && storeTypeId) {
        formDataToSend.append('store_type_id', storeTypeId);
      }

      // Image Handling - Use original file if available
      if (formData.imageFile) {
        formDataToSend.append('image', formData.imageFile);
      } else if (formData.image && formData.image.startsWith('data:image')) {
        // Fallback for Base64 (though we prefer imageFile)
        const fetchResponse = await fetch(formData.image);
        const blob = await fetchResponse.blob();
        formDataToSend.append('image', blob, 'image.jpg');
      }

      // SEO
      if (formData.seoKeywords?.trim())
        formDataToSend.append('seo_keywords', formData.seoKeywords.trim());
      if (formData.metaKeywords?.trim())
        formDataToSend.append('meta_keywords', formData.metaKeywords.trim());

      // إرسال البيانات إلى API
      const response = await departmentsAPI.create(formDataToSend);

      // التحقق من الاستجابة
      if (response && response.success) {
        const newDepartment = response.data;

        // إرسال event لتحديث القوائم
        window.dispatchEvent(new CustomEvent('departmentsUpdated', { detail: newDepartment }));

        setSnackbar({
          open: true,
          message: 'تم إضافة القسم بنجاح',
          severity: 'success',
        });

        setOpenAddDialog(false);

        // استدعاء callback
        if (onDepartmentAdded) {
          onDepartmentAdded({
            id: newDepartment.id,
            name: newDepartment.name,
            nameEn: newDepartment.name_en || '',
          });
        }

        // إغلاق dialog الرئيسي بعد لحظة
        setTimeout(() => {
          if (onClose) {
            onClose();
          }
        }, 500);
      } else {
        // معالجة الأخطاء من API
        let errorMessage = 'حدث خطأ أثناء إضافة القسم';

        if (response) {
          if (response.message) {
            errorMessage = response.message;
          } else if (response.errors) {
            // إذا كانت هناك أخطاء validation
            const errorMessages = Object.values(response.errors).flat().join(', ');
            errorMessage = errorMessages || errorMessage;
          }
        }

        setSnackbar({
          open: true,
          message: errorMessage,
          severity: 'error',
        });
      }
    } catch (error) {
      // Error saving department

      // معالجة الأخطاء بشكل أفضل
      let errorMessage = 'حدث خطأ أثناء إضافة القسم';

      if (error.message) {
        errorMessage = error.message;
      } else if (error.response) {
        // إذا كان هناك response من API
        try {
          const errorData = await error.response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.errors) {
            const errorMessages = Object.values(errorData.errors).flat().join(', ');
            errorMessage = errorMessages || errorMessage;
          }
        } catch {
          // إذا فشل parsing JSON
          errorMessage = error.response.statusText || errorMessage;
        }
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const [mainDepartments, setMainDepartments] = useState([]);

  // تحميل الأقسام الرئيسية من API
  useEffect(() => {
    const loadMainDepartments = async () => {
      try {
        const response = await departmentsAPI.getMain();
        let departments = [];
        if (Array.isArray(response)) {
          departments = response;
        } else if (response.success && response.data) {
          departments = Array.isArray(response.data) ? response.data : response.data.data || [];
        } else if (response.data && Array.isArray(response.data)) {
          departments = response.data;
        }

        // إزالة العناصر المكررة بناءً على id
        const uniqueDepartments = departments.filter(
          (dept, index, self) => index === self.findIndex((d) => d.id === dept.id),
        );

        setMainDepartments(uniqueDepartments);
      } catch {
        // Error loading main departments
        setMainDepartments([]);
      }
    };

    if (mode === 'sub' && open) {
      loadMainDepartments();
    }
  }, [mode, open]);

  // تنظيف parentDepartment إذا لم يكن موجوداً في mainDepartments
  useEffect(() => {
    if (mode === 'sub' && mainDepartments.length > 0 && formData.parentDepartment) {
      const exists = mainDepartments.some(
        (dept) =>
          dept.id === parseInt(formData.parentDepartment) ||
          String(dept.id) === formData.parentDepartment,
      );
      if (!exists) {
        setFormData((prev) => ({ ...prev, parentDepartment: parentDepartmentId || '' }));
      }
    }
  }, [mainDepartments, mode, formData.parentDepartment, parentDepartmentId]);

  return (
    <>
      {/* Add Department Dialog */}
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
        titleAr={mode === 'main' ? 'إضافة قسم رئيسي جديد' : 'إضافة قسم فرعي جديد'}
        titleEn={mode === 'main' ? 'Add New Main Department' : 'Add New Sub Department'}
        maxWidth="md"
      >
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="اسم القسم"
              placeholder="أدخل اسم القسم"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Department Name (English)"
              placeholder="Enter department name in English"
              value={formData.nameEn}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="الوصف"
              placeholder="أدخل وصف القسم"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description (English)"
              placeholder="Enter department description in English"
              value={formData.descriptionEn}
              onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
            />
          </Grid>
          {mode === 'sub' ? (
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>القسم الرئيسي</InputLabel>
                <Select
                  label="القسم الرئيسي"
                  value={(() => {
                    if (!formData.parentDepartment || mainDepartments.length === 0) {
                      return '';
                    }
                    const exists = mainDepartments.some(
                      (dept) =>
                        dept.id === parseInt(formData.parentDepartment) ||
                        String(dept.id) === formData.parentDepartment,
                    );
                    return exists ? String(formData.parentDepartment) : '';
                  })()}
                  onChange={(e) => setFormData({ ...formData, parentDepartment: e.target.value })}
                  disabled
                >
                  {mainDepartments.map((dept, index) => (
                    <MenuItem key={`main-dept-${dept.id}-${index}`} value={String(dept.id)}>
                      {dept.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                تم تحديد القسم الرئيسي تلقائياً
              </Typography>
            </Grid>
          ) : (
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth required>
                <InputLabel>نوع المتجر *</InputLabel>
                <Select
                  label="نوع المتجر *"
                  value={
                    // التأكد من أن القيمة موجودة في الخيارات المتاحة
                    formData.storeType &&
                    storeTypesList.some((st) => st.code === formData.storeType)
                      ? formData.storeType
                      : ''
                  }
                  onChange={(e) => setFormData({ ...formData, storeType: e.target.value })}
                  disabled={!!storeType} // تعطيل إذا تم تمرير storeType من الخارج
                >
                  <MenuItem value="">اختر نوع المتجر</MenuItem>
                  {storeTypesList.map((st, index) => (
                    <MenuItem key={`store-type-${st.id}-${index}`} value={st.code}>
                      {st.name || st.name_en}
                    </MenuItem>
                  ))}
                </Select>
                {storeType && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    تم تحديد نوع المتجر تلقائياً
                  </Typography>
                )}
              </FormControl>
            </Grid>
          )}
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControl fullWidth>
              <InputLabel>الحالة</InputLabel>
              <Select
                label="الحالة"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <MenuItem value="active">نشط</MenuItem>
                <MenuItem value="inactive">غير نشط</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              type="number"
              label="ترتيب العرض"
              placeholder="0"
              value={formData.displayOrder}
              onChange={(e) =>
                setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })
              }
              helperText="ترتيب عرض القسم في القوائم"
            />
          </Grid>

          {/* صورة القسم */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="h6" gutterBottom>
              <ImageIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              صورة القسم
            </Typography>
            {formData.image ? (
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  maxWidth: 600,
                  width: '100%',
                  mb: 2,
                  mx: 'auto',
                }}
              >
                <Box
                  component="img"
                  src={formData.image}
                  alt="صورة القسم"
                  sx={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: 500,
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
                    bgcolor: 'rgba(255, 255, 255, 0.9)',
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 1)',
                    },
                  }}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, image: '', imageFile: null }));
                  }}
                >
                  <DeleteIcon />
                </IconButton>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  onClick={() => {
                    document.getElementById('department-image-upload').click();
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
                  py: 4,
                  px: 3,
                  border: 2,
                  borderStyle: 'dashed',
                  borderRadius: 2,
                  borderColor: 'primary.main',
                  maxWidth: 500,
                  width: '100%',
                  mx: 'auto',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': {
                    borderColor: 'primary.dark',
                    bgcolor: 'action.hover',
                  },
                }}
                onClick={() => {
                  document.getElementById('department-image-upload').click();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const files = Array.from(e.dataTransfer.files);
                  if (files.length > 0 && files[0].type.startsWith('image/')) {
                    handleImageUpload(files[0]);
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                }}
              >
                <CloudUploadIcon sx={{ fontSize: 48, mb: 2, color: 'primary.main' }} />
                <Typography variant="h6" gutterBottom>
                  رفع صورة القسم
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  اسحب وأفلت الصورة هنا أو انقر للتصفح
                </Typography>
                <Button variant="contained" startIcon={<UploadIcon />} sx={{ mr: 2 }}>
                  رفع الصورة
                </Button>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                  الصيغ المدعومة: JPG, PNG, WEBP (حد أقصى 20MB)
                </Typography>
              </Box>
            )}
            <input
              id="department-image-upload"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleImageUpload(file);
                }
              }}
            />
          </Grid>

          {/* SEO Section */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              إعدادات SEO
            </Typography>
          </Grid>

          {/* SEO Keywords */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="كلمات SEO"
              value={formData.seoKeywords || ''}
              onChange={(e) => setFormData({ ...formData, seoKeywords: e.target.value })}
              placeholder="كلمات SEO مفصولة بفواصل"
              helperText="الكلمات المفتاحية لتحسين محركات البحث"
            />
          </Grid>

          {/* Meta Tag Keywords */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="كلمات الميتا تاج"
              value={formData.metaTagKeywords || ''}
              onChange={(e) => setFormData({ ...formData, metaTagKeywords: e.target.value })}
              placeholder="كلمات الميتا تاج مفصولة بفواصل"
              helperText="كلمات الميتا تاج لتحسين محركات البحث"
            />
          </Grid>

          {/* Meta Keywords */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="الكلمات الدليلية"
              value={formData.metaKeywords || ''}
              onChange={(e) => {
                // إضافة فاصلة تلقائياً عند كتابة كلمة جديدة
                let value = e.target.value;
                // إزالة المسافات الزائدة
                value = value.replace(/\s+/g, ' ').trim();
                // استبدال المسافات بفواصل إذا لم تكن هناك فواصل
                if (value && !value.includes(',')) {
                  // إذا كان المستخدم يكتب كلمة جديدة بعد مسافة، أضف فاصلة
                  const words = value.split(' ');
                  if (words.length > 1) {
                    value = words.join(', ');
                  }
                }
                setFormData({ ...formData, metaKeywords: value });
              }}
              onBlur={(e) => {
                // عند فقدان التركيز، تأكد من وجود فواصل بين الكلمات
                let value = e.target.value;
                if (value) {
                  // استبدال المسافات المتعددة بفواصل
                  value = value
                    .split(/[,\s]+/)
                    .filter((word) => word.trim())
                    .join(', ');
                  setFormData({ ...formData, metaKeywords: value });
                }
              }}
              placeholder="أدخل الكلمات الدليلية مفصولة بفواصل (مثال: كلمة1، كلمة2، كلمة3)"
              helperText="الكلمات الدليلية لتحسين محركات البحث - استخدم الفاصلة للفصل بين الكلمات"
            />
          </Grid>
        </Grid>
      </AddModal>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ zIndex: 99999 }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

DepartmentManagerDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  onDepartmentAdded: PropTypes.func,
  mode: PropTypes.oneOf(['main', 'sub']),
  parentDepartmentId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  storeType: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

DepartmentManagerDialog.defaultProps = {
  open: false,
  onClose: null,
  onDepartmentAdded: null,
  mode: 'main',
  parentDepartmentId: null,
  storeType: null,
};

export default DepartmentManagerDialog;
