import { useState, useEffect } from 'react';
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
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Divider,
} from '@mui/material';
import { DeleteOutline as DeleteIcon, Add as AddIcon, Edit as EditIcon } from '@mui/icons-material';
import AddModal from '../../../../../components/shared/AddModal';

import optionsAPI from '../../../../../api/system/options';

const ProductOptionManagerDialog = ({ open, onClose, onOptionAdded, optionToEdit = null }) => {
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
    nameAr: '',
    nameEn: '',
    code: '',
    type: 'select',
    required: false,
    multiSelect: false,
    status: 'active',
    position: 0,
    values: [], // Array to hold option values
  });

  // State for new value being added
  const [newValue, setNewValue] = useState({
    valueAr: '',
    valueEn: '',
    code: '',
    quantity: 0,
    priceModifier: 0,
    barcode: '',
    required: false,
  });

  // عند فتح dialog
  useEffect(() => {
    if (open) {
      if (optionToEdit) {
        // Edit Mode
        setFormData({
          nameAr: optionToEdit.name?.ar || optionToEdit.nameAr || '',
          nameEn: optionToEdit.name?.en || optionToEdit.nameEn || '',
          code: optionToEdit.code || '',
          // Default to 'select' if type is missing or we want to force it, otherwise keep existing
          type: optionToEdit.type || 'select',
          required: optionToEdit.required || false,
          multiSelect: optionToEdit.multi_select || false,
          status: optionToEdit.status || 'active',
          position: optionToEdit.position || 0,
          values: optionToEdit.values || [],
        });
      } else {
        // Add Mode
        setFormData({
          nameAr: '',
          nameEn: '',
          code: '',
          type: 'select', // Default type
          required: false,
          multiSelect: false,
          status: 'active',
          position: 0,
          values: [],
        });
        setNewValue({
          // Reset new value form
          valueAr: '',
          valueEn: '',
          code: '',
          quantity: 0,
          priceModifier: 0,
          barcode: '',
          required: false,
        });
      }

      // فتح dialog الإضافة بعد لحظة قصيرة لضمان عدم تعارض Focus
      setTimeout(() => {
        setOpenAddDialog(true);
      }, 100);
    }
  }, [open, optionToEdit]);

  // توليد code تلقائياً من الاسم الإنجليزي (حسب طلب المستخدم)
  useEffect(() => {
    if (formData.nameEn && !formData.code) {
      // Only if code is empty (new)
      // If editing, we might want to keep existing code unless user clears it, but field is hidden/disabled now.
      // Let's generate it only if it's empty to avoid overwriting existing codes in weird ways,
      // though for new options it will be empty.
      const code = formData.nameEn
        .toUpperCase()
        .replace(/\s+/g, '_')
        .replace(/[^A-Z0-9_]/g, '');
      setFormData((prev) => ({ ...prev, code }));
    }
  }, [formData.nameEn]);

  // توليد code للقيمة الجديدة من الاسم الإنجليزي للقيمة
  useEffect(() => {
    if (newValue.valueEn && !newValue.code) {
      const code = newValue.valueEn
        .toUpperCase()
        .replace(/\s+/g, '_')
        .replace(/[^A-Z0-9_]/g, '');
      setNewValue((prev) => ({ ...prev, code }));
    }
  }, [newValue.valueEn]);

  // State for editing value
  const [editingValueIndex, setEditingValueIndex] = useState(null);

  const handleAddValue = () => {
    if (!newValue.valueAr || !newValue.valueEn) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم القيمة بالعربية والإنجليزية',
        severity: 'error',
      });
      return;
    }

    // Add to values list
    const valToAdd = {
      ...newValue,
      id: `temp_${Date.now()}`, // Temporary ID
      code:
        newValue.code ||
        newValue.valueEn
          .toUpperCase()
          .replace(/\s+/g, '_')
          .replace(/[^A-Z0-9_]/g, ''),
    };

    setFormData((prev) => ({
      ...prev,
      values: [...prev.values, valToAdd],
    }));

    // Reset form
    setNewValue({
      valueAr: '',
      valueEn: '',
      code: '',
      quantity: 0,
      priceModifier: 0,
      barcode: '',
      required: false,
    });
  };

  const handleEditValue = (index) => {
    const valueToEdit = formData.values[index];
    setNewValue({
      valueAr: valueToEdit.valueAr || valueToEdit.name?.ar || '',
      valueEn: valueToEdit.valueEn || valueToEdit.name?.en || '',
      code: valueToEdit.code || '',
      quantity: valueToEdit.quantity || 0,
      priceModifier: valueToEdit.priceModifier || 0,
      barcode: valueToEdit.barcode || '',
      required: valueToEdit.required || false,
    });
    setEditingValueIndex(index);
  };

  const handleUpdateValue = () => {
    if (!newValue.valueAr || !newValue.valueEn) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم القيمة بالعربية والإنجليزية',
        severity: 'error',
      });
      return;
    }

    const updatedValues = [...formData.values];
    updatedValues[editingValueIndex] = {
      ...updatedValues[editingValueIndex],
      ...newValue,
      // regenerate code if empty? maybe better to keep existing unless explicitly changed
    };

    setFormData((prev) => ({
      ...prev,
      values: updatedValues,
    }));

    // Reset form and edit state
    setNewValue({
      valueAr: '',
      valueEn: '',
      code: '',
      quantity: 0,
      priceModifier: 0,
      barcode: '',
      required: false,
    });
    setEditingValueIndex(null);
  };

  const handleCancelEdit = () => {
    setNewValue({
      valueAr: '',
      valueEn: '',
      code: '',
      quantity: 0,
      priceModifier: 0,
      barcode: '',
      required: false,
    });
    setEditingValueIndex(null);
  };

  const handleRemoveValue = (index) => {
    // If we are editing the item being removed, cancel edit
    if (editingValueIndex === index) {
      handleCancelEdit();
    } else if (editingValueIndex !== null && index < editingValueIndex) {
      // Adjust index if removing Item before the one being edited
      setEditingValueIndex(editingValueIndex - 1);
    }

    setFormData((prev) => ({
      ...prev,
      values: prev.values.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    if (!formData.nameAr.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم الخيار بالعربية',
        severity: 'error',
      });
      return;
    }

    if (!formData.code.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال كود الخيار',
        severity: 'error',
      });
      return;
    }

    // التحقق من عدم تكرار الكود - this assumes backend will handle uniqueness check and return 422
    // But we can do a check if we want or just rely on backend error

    setLoading(true);

    try {
      const newOption = {
        name: { ar: formData.nameAr, en: formData.nameEn || formData.nameAr },
        code: formData.code,
        type: formData.type,
        required: formData.required,
        multi_select: formData.multiSelect,
        status: formData.status,
        position: formData.position,
        values: formData.values,
      };

      // إضافة أو تعديل الخيار باستخدام API
      let response;
      if (optionToEdit) {
        response = await optionsAPI.update(optionToEdit.id, newOption);
      } else {
        response = await optionsAPI.create(newOption);
      }

      if (response && response.success) {
        setSnackbar({
          open: true,
          message: optionToEdit ? 'تم تحديث الخيار بنجاح' : 'تم إضافة الخيار بنجاح',
          severity: 'success',
        });

        setOpenAddDialog(false);

        // استدعاء callback
        if (onOptionAdded) {
          onOptionAdded(response.data);
        }

        // إغلاق dialog الرئيسي بعد لحظة
        setTimeout(() => {
          if (onClose) {
            onClose();
          }
        }, 500);
      }
    } catch (error) {
      console.error('Error saving product option:', error);
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء إضافة الخيار',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Add Product Option Dialog */}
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
        titleAr={optionToEdit ? 'تعديل خيار المنتج' : 'إضافة خيار منتج جديد'}
        titleEn={optionToEdit ? 'Edit Product Option' : 'Add New Product Option'}
        saveLabelAr={optionToEdit ? 'تحديث' : 'حفظ'}
        maxWidth="md"
      >
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="اسم الخيار (عربي)"
              placeholder="أدخل اسم الخيار بالعربية"
              value={formData.nameAr}
              onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Option Name (English)"
              placeholder="Enter option name in English"
              value={formData.nameEn}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
            />
          </Grid>
          {/* Code field hidden as requested, generated from English Name */}
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'none' }}>
            <TextField fullWidth label="كود الخيار" value={formData.code} disabled />
          </Grid>
          {/* Removed Type Selection as per request - defaulting to 'select' hiddenly */}
          {/* 
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControl fullWidth>
              <InputLabel>نوع الخيار</InputLabel>
              <Select ... > ... </Select>
            </FormControl>
          </Grid> 
          */}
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
              value={formData.position}
              onChange={(e) =>
                setFormData({ ...formData, position: parseInt(e.target.value) || 0 })
              }
              helperText="ترتيب عرض الخيار في القوائم"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.required}
                  onChange={(e) => setFormData({ ...formData, required: e.target.checked })}
                />
              }
              label="خيار إلزامي"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.multiSelect}
                  onChange={(e) => setFormData({ ...formData, multiSelect: e.target.checked })}
                />
              }
              label="السماح باختيار أكثر من قيمة"
            />
          </Grid>

          {/* Section: Manage Option Values */}
          <Grid size={{ xs: 12 }}>
            <Divider sx={{ my: 2 }}>قيم الخيار</Divider>
            <Typography variant="subtitle1" gutterBottom>
              إضافة قيم (ألوان، مقاسات..)
            </Typography>

            {/* Add Value Mini-Form */}
            <Box sx={{ p: 2, border: '1px dashed grey', borderRadius: 1, mb: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="الاسم (عربي)"
                    value={newValue.valueAr}
                    onChange={(e) => setNewValue({ ...newValue, valueAr: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Name (English)"
                    value={newValue.valueEn}
                    onChange={(e) => setNewValue({ ...newValue, valueEn: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="الكمية"
                    type="number"
                    value={newValue.quantity}
                    onChange={(e) =>
                      setNewValue({ ...newValue, quantity: parseInt(e.target.value) || 0 })
                    }
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="تعديل السعر (+/-)"
                    type="number"
                    value={newValue.priceModifier}
                    onChange={(e) =>
                      setNewValue({ ...newValue, priceModifier: parseFloat(e.target.value) || 0 })
                    }
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="الباركود"
                    value={newValue.barcode}
                    onChange={(e) => setNewValue({ ...newValue, barcode: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 3 }} sx={{ display: 'flex', alignItems: 'center' }}>
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={newValue.required}
                        onChange={(e) => setNewValue({ ...newValue, required: e.target.checked })}
                      />
                    }
                    label="مطلوب"
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 2 }}>
                  {editingValueIndex !== null ? (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        color="primary"
                        onClick={handleUpdateValue}
                        startIcon={<EditIcon />}
                      >
                        تحديث
                      </Button>
                      <Button
                        fullWidth
                        variant="outlined"
                        color="secondary"
                        onClick={handleCancelEdit}
                      >
                        إلغاء
                      </Button>
                    </Box>
                  ) : (
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={handleAddValue}
                      startIcon={<AddIcon />}
                    >
                      إضافة
                    </Button>
                  )}
                </Grid>
              </Grid>
            </Box>

            {/* Values List */}
            {formData.values.length > 0 && (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>الاسم (عربي)</TableCell>
                      <TableCell>Name (English)</TableCell>
                      <TableCell>الكمية</TableCell>
                      <TableCell>السعر</TableCell>
                      <TableCell>مطلوب</TableCell>
                      <TableCell>حذف</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {formData.values.map((val, index) => (
                      <TableRow key={index}>
                        <TableCell>{val.valueAr}</TableCell>
                        <TableCell>{val.valueEn}</TableCell>
                        <TableCell>{val.quantity}</TableCell>
                        <TableCell>{val.priceModifier}</TableCell>
                        <TableCell>{val.required ? 'نعم' : 'لا'}</TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleEditValue(index)}
                            sx={{ mr: 1 }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemoveValue(index)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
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

export default ProductOptionManagerDialog;
