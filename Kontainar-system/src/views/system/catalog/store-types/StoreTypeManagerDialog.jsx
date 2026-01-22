import React, { useState, useEffect } from 'react';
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
  Alert,
  Snackbar,
} from '@mui/material';
import AddModal from '../../../../components/shared/AddModal';
import storeTypesAPI from '../../../../api/system/storeTypes';

const StoreTypeManagerDialog = ({ open, onClose, onStoreTypeAdded }) => {
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    description: '',
    descriptionEn: '',
    status: 'active',
    displayOrder: 0,
  });

  // دالة لتحويل النص إلى كود (slug)
  const generateCodeFromName = (name) => {
    if (!name || typeof name !== 'string') return '';

    // تحويل النص إلى كود
    let code = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // إزالة الأحرف الخاصة
      .replace(/[\s_]+/g, '_') // استبدال المسافات والشرطات السفلية بشرطة سفلية واحدة
      .replace(/^-+|-+$/g, ''); // إزالة الشرطات من البداية والنهاية

    // إذا كان الكود فارغاً بعد التحويل، استخدم timestamp
    if (!code || code.trim() === '') {
      code = `store_type_${Date.now().toString().slice(-6)}`;
    }

    return code;
  };

  // عند فتح dialog، افتح dialog الإضافة تلقائياً
  useEffect(() => {
    if (open) {
      setFormData({
        name: '',
        nameEn: '',
        description: '',
        descriptionEn: '',
        status: 'active',
        displayOrder: 0,
      });
      // فتح dialog الإضافة بعد لحظة قصيرة لضمان عدم تعارض Focus
      setTimeout(() => {
        setOpenAddDialog(true);
      }, 100);
    }
  }, [open]);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم نوع المتجر',
        severity: 'error',
      });
      return;
    }

    setLoading(true);

    try {
      // توليد الكود تلقائياً
      let finalCode = generateCodeFromName(formData.nameEn || formData.name);

      // تحضير البيانات للإرسال إلى API
      const storeTypeData = {
        name: formData.name,
        name_en: formData.nameEn || null,
        code: finalCode,
        description: formData.description || null,
        description_en: formData.descriptionEn || null,
        enabled: formData.status === 'active',
        sort_order: formData.displayOrder || 0,
      };

      // إرسال البيانات إلى API
      const response = await storeTypesAPI.create(storeTypeData);

      if (response.success) {
        const newStoreType = response.data;

        // إرسال event لتحديث القوائم
        window.dispatchEvent(new CustomEvent('storeTypesUpdated', { detail: newStoreType }));

        setSnackbar({
          open: true,
          message: 'تم إضافة نوع المتجر بنجاح',
          severity: 'success',
        });

        setOpenAddDialog(false);

        // استدعاء callback
        if (onStoreTypeAdded) {
          onStoreTypeAdded({
            id: newStoreType.id,
            name: newStoreType.name,
            nameEn: newStoreType.name_en || '',
          });
        }

        // إغلاق dialog الرئيسي بعد لحظة
        setTimeout(() => {
          if (onClose) {
            onClose();
          }
        }, 500);
      } else {
        setSnackbar({
          open: true,
          message: response.message || 'حدث خطأ أثناء إضافة نوع المتجر',
          severity: 'error',
        });
      }
    } catch (error) {
      console.error('Error saving store type:', error);
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء إضافة نوع المتجر',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Add Store Type Dialog */}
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
        titleAr="إضافة نوع متجر جديد"
        titleEn="Add New Store Type"
        maxWidth="md"
      >
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="اسم نوع المتجر (عربي) *"
              placeholder="أدخل اسم نوع المتجر"
              value={formData.name}
              onChange={(e) => {
                const newName = e.target.value;
                setFormData((prev) => {
                  // توليد الكود تلقائياً من الاسم الإنجليزي إذا كان متوفراً، وإلا من العربي
                  let newCode = generateCodeFromName(prev.nameEn || newName);
                  return { ...prev, name: newName };
                });
              }}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Store Type Name (English) *"
              placeholder="Enter store type name in English"
              value={formData.nameEn}
              onChange={(e) => {
                const newNameEn = e.target.value;
                setFormData((prev) => {
                  // توليد الكود تلقائياً من الاسم الإنجليزي
                  return { ...prev, nameEn: newNameEn };
                });
              }}
              required
              helperText="سيتم توليد الكود تلقائياً من هذا الاسم"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="الوصف"
              placeholder="أدخل وصف نوع المتجر"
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
              placeholder="Enter store type description in English"
              value={formData.descriptionEn}
              onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
            />
          </Grid>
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
              helperText="ترتيب عرض نوع المتجر في القوائم"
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

export default StoreTypeManagerDialog;
