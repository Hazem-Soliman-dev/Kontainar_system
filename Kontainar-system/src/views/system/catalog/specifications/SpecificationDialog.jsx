import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  IconButton,
  Typography,
  Grid,
  Divider,
  Stack,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import specificationsAPI from '../../../../api/system/specifications';

const SpecificationDialog = ({ open, onClose, specificationToEdit, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: { ar: '', en: '' },
    values: [], // Array of { ar: '', en: '' }
    status: true,
  });

  useEffect(() => {
    if (specificationToEdit) {
      setFormData({
        name: {
          ar: specificationToEdit.name?.ar || specificationToEdit.nameAr || '',
          en: specificationToEdit.name?.en || specificationToEdit.nameEn || '',
        },
        values: Array.isArray(specificationToEdit.values)
          ? specificationToEdit.values.map((v) => ({
              ar: v.ar || v, // Handle legacy simple strings if any
              en: v.en || v,
            }))
          : [],
        status: specificationToEdit.status !== undefined ? specificationToEdit.status : true,
      });
    } else {
      setFormData({
        name: { ar: '', en: '' },
        values: [{ ar: '', en: '' }], // Start with one empty value row
        status: true,
      });
    }
  }, [specificationToEdit, open]);

  const handleNameChange = (lang, value) => {
    setFormData((prev) => ({
      ...prev,
      name: { ...prev.name, [lang]: value },
    }));
  };

  const handleValueChange = (index, lang, value) => {
    const newValues = [...formData.values];
    newValues[index] = { ...newValues[index], [lang]: value };
    setFormData((prev) => ({ ...prev, values: newValues }));
  };

  const addValueRow = () => {
    setFormData((prev) => ({
      ...prev,
      values: [...prev.values, { ar: '', en: '' }],
    }));
  };

  const removeValueRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      values: prev.values.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Filter out empty values
      const cleanedValues = formData.values.filter((v) => v.ar.trim() !== '' || v.en.trim() !== '');

      const payload = {
        ...formData,
        values: cleanedValues,
      };

      let response;
      if (specificationToEdit) {
        response = await specificationsAPI.update(specificationToEdit.id, payload);
      } else {
        response = await specificationsAPI.create(payload);
      }

      if (onSave) onSave(response.data);
      onClose();
    } catch (error) {
      console.error('Error saving specification:', error);
      // You might want to pass error up or show snackbar here if implemented
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{specificationToEdit ? 'تعديل المواصفة' : 'إضافة مواصفة جديدة'}</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              بيانات المواصفة
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="الاسم (عربي)"
                  fullWidth
                  value={formData.name.ar}
                  onChange={(e) => handleNameChange('ar', e.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label="Name (English)"
                  fullWidth
                  value={formData.name.en}
                  onChange={(e) => handleNameChange('en', e.target.value)}
                  required
                  sx={{ direction: 'ltr' }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.status}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, status: e.target.checked }))
                      }
                    />
                  }
                  label="نشط"
                />
              </Grid>
            </Grid>
          </Box>

          <Divider />

          <Box>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
            >
              <Typography variant="subtitle2">قيم المواصفة (Predefined Values)</Typography>
              <Button startIcon={<AddIcon />} size="small" onClick={addValueRow}>
                إضافة قيمة
              </Button>
            </Box>

            <Stack spacing={2}>
              {formData.values.map((val, index) => (
                <Box key={index} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    label={`قيمة ${index + 1} (عربي)`}
                    size="small"
                    fullWidth
                    value={val.ar}
                    onChange={(e) => handleValueChange(index, 'ar', e.target.value)}
                  />
                  <TextField
                    label={`Value ${index + 1} (En)`}
                    size="small"
                    fullWidth
                    value={val.en}
                    onChange={(e) => handleValueChange(index, 'en', e.target.value)}
                    sx={{ direction: 'ltr' }}
                  />
                  <IconButton color="error" size="small" onClick={() => removeValueRow(index)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
              {formData.values.length === 0 && (
                <Typography variant="body2" color="text.secondary" align="center">
                  لا توجد قيم مضافة. أضف قيم لتسهيل الاختيار لاحقاً.
                </Typography>
              )}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>إلغاء</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'جاري الحفظ...' : 'حفظ'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SpecificationDialog;
