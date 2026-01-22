import React, { useState, useEffect } from 'react';
import {
  Typography,
  TextField,
  Grid,
  Box,
  Alert,
  Snackbar,
  FormControlLabel,
  Switch,
  IconButton,
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';
import AddModal from '../../../../../components/shared/AddModal';

import optionsAPI from '../../../../../api/system/options';

const ProductOptionValueDialog = ({ open, onClose, optionId, onValueAdded }) => {
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [option, setOption] = useState(null);
  const [formData, setFormData] = useState({
    valueAr: '',
    valueEn: '',
    code: '',
    quantity: 0,
    priceModifier: 0,
    rewardPoints: 0,
    required: false,
    barcode: '',
    serialNumber: '',
  });

  // تحميل بيانات الخيار
  // تحميل بيانات الخيار
  useEffect(() => {
    const fetchOption = async () => {
      if (optionId) {
        try {
          const response = await optionsAPI.getById(optionId);
          if (response && response.success) {
            setOption(response.data);
          }
        } catch (error) {
          console.error('Error fetching option:', error);
          setSnackbar({
            open: true,
            message: 'حدث خطأ أثناء تحميل بيانات الخيار',
            severity: 'error',
          });
        }
      }
    };
    fetchOption();
  }, [optionId]);

  // عند فتح dialog، افتح dialog الإضافة تلقائياً
  useEffect(() => {
    if (open && option) {
      setFormData({
        valueAr: '',
        valueEn: '',
        code: '',
        quantity: 0,
        priceModifier: 0,
        required: false,
        barcode: Math.floor(Math.random() * 1000000000000)
          .toString()
          .padStart(13, '0'), // Auto-generate initial barcode
      });
      // فتح dialog الإضافة بعد لحظة قصيرة لضمان عدم تعارض Focus
      setTimeout(() => {
        setOpenAddDialog(true);
      }, 100);
    }
  }, [open, option]);

  // توليد code تلقائياً من القيمة الإنجليزية
  useEffect(() => {
    if (formData.valueEn && !formData.code) {
      const code = formData.valueEn
        .toUpperCase()
        .replace(/\s+/g, '_')
        .replace(/[^A-Z0-9_]/g, '');
      setFormData((prev) => ({ ...prev, code }));
    }
  }, [formData.valueEn]);

  const handleSave = async () => {
    if (!formData.valueAr.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال القيمة بالعربية',
        severity: 'error',
      });
      return;
    }

    /* Code validation managed locally or auto-generated */
    if (!formData.code && formData.valueEn) {
      const code = formData.valueEn
        .toUpperCase()
        .replace(/\s+/g, '_')
        .replace(/[^A-Z0-9_]/g, '');
      // We can't easily set state and rely on it immediately in same func, so use temp var
      formData.code = code;
    }

    if (!formData.code) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال الاسم الإنجليزي لتوليد الكود',
        severity: 'error',
      });
      return;
    }

    // التحقق من عدم تكرار الكود في قيم الخيار
    if (option && option.values) {
      const codeExists = option.values.some((val) => val.code === formData.code);
      if (codeExists) {
        setSnackbar({
          open: true,
          message: 'كود القيمة موجود بالفعل في هذا الخيار، يرجى اختيار كود آخر',
          severity: 'error',
        });
        return;
      }
    }

    setLoading(true);

    try {
      const newValue = {
        id: `val_${Date.now()}`,
        valueAr: formData.valueAr,
        valueEn: formData.valueEn || formData.valueAr,
        code: formData.code,
        quantity: formData.quantity || 0,
        priceModifier: formData.priceModifier || 0,
        required: formData.required,
        barcode: formData.barcode || '',
        subValues: [],
      };

      // تحديث الخيار بإضافة القيمة الجديدة
      const currentValues = option.values || [];
      const updatedValues = [...currentValues, newValue];

      const response = await optionsAPI.update(optionId, { values: updatedValues });

      if (response && response.success) {
        setSnackbar({
          open: true,
          message: 'تم إضافة القيمة بنجاح',
          severity: 'success',
        });

        setOpenAddDialog(false);

        // استدعاء callback
        if (onValueAdded) {
          onValueAdded(newValue);
        }

        // إغلاق dialog الرئيسي بعد لحظة
        setTimeout(() => {
          if (onClose) {
            onClose();
          }
        }, 500);

        // Re-fetch option to keep sync
        const fetchResponse = await optionsAPI.getById(optionId);
        if (fetchResponse && fetchResponse.success) {
          setOption(fetchResponse.data);
        }
      }
    } catch (error) {
      console.error('Error saving product option value:', error);
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء إضافة القيمة',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!option) {
    return null;
  }

  return (
    <>
      {/* Add Product Option Value Dialog */}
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
        titleAr={`إضافة قيمة لخيار "${option.name?.ar}"`}
        titleEn={`Add Value to Option "${option.name?.en}"`}
        maxWidth="md"
      >
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="القيمة (عربي)"
              placeholder="أدخل القيمة بالعربية"
              value={formData.valueAr}
              onChange={(e) => setFormData({ ...formData, valueAr: e.target.value })}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Value (English)"
              placeholder="Enter value in English"
              value={formData.valueEn}
              onChange={(e) => setFormData({ ...formData, valueEn: e.target.value })}
            />
          </Grid>
          {/* Code Field Hidden */}
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'none' }}>
            <TextField fullWidth label="كود القيمة" value={formData.code} disabled />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              type="number"
              label="الكمية"
              placeholder="0"
              value={formData.quantity}
              onChange={(e) =>
                setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })
              }
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              type="number"
              label="تعديل السعر"
              placeholder="0.00"
              value={formData.priceModifier}
              onChange={(e) =>
                setFormData({ ...formData, priceModifier: parseFloat(e.target.value) || 0 })
              }
              helperText="القيمة الإضافية أو الناقصة من السعر الأساسي"
              InputProps={{
                startAdornment: <Typography sx={{ mr: 1 }}>ر.س</Typography>,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="الباركود"
              placeholder="أدخل الباركود"
              value={formData.barcode}
              onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
              InputProps={{
                endAdornment: (
                  <IconButton
                    onClick={() => {
                      const random = Math.floor(Math.random() * 1000000000000)
                        .toString()
                        .padStart(13, '0');
                      setFormData({ ...formData, barcode: random });
                    }}
                  >
                    <RefreshIcon />
                  </IconButton>
                ),
              }}
            />
          </Grid>
          {/* Removed Reward Points and Serial Number as per request */}
          <Grid size={{ xs: 12 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.required}
                  onChange={(e) => setFormData({ ...formData, required: e.target.checked })}
                />
              }
              label="قيمة إلزامية"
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

export default ProductOptionValueDialog;
