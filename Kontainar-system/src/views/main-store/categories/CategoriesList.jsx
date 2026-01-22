import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  Avatar,
  Card,
  CardContent,
  Stack,
  InputAdornment,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  MenuItem,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Category as CategoryIcon,
  Search as SearchIcon,
  FolderOpen as FolderIcon,
  Save as SaveIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';

import mainStoreApi from '../../../services/mainStoreApi';

const CategoriesList = () => {
  const theme = useTheme();
  
  const BCrumb = [
    { to: '/main-store/dashboard', title: 'لوحة التحكم' },
    { title: 'الأقسام والفئات' },
  ];

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dialog States
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    description: '',
    parent_id: '',
    image: null
  });
  const [actionLoading, setActionLoading] = useState(false);
  
  // Feedback State
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await mainStoreApi.getCategories();
      setCategories(response.data || []);
    } catch (err) {
      setError('فشل في تحميل الأقسام');
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenDialog = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name_ar: category.name?.ar || '',
        name_en: category.name?.en || '',
        description: category.description || '',
        parent_id: category.parent_id || '',
        image: null // Handle image separately if needed
      });
    } else {
      setEditingCategory(null);
      setFormData({
        name_ar: '',
        name_en: '',
        description: '',
        parent_id: '',
        image: null
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingCategory(null);
    setFormData({ name_ar: '', name_en: '', description: '', parent_id: '', image: null });
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSave = async () => {
    try {
      setActionLoading(true);
      
      const body = {
        name: { ar: formData.name_ar, en: formData.name_en },
        description: formData.description,
        parent_id: formData.parent_id || null,
      };

      if (editingCategory) {
        await mainStoreApi.updateCategory(editingCategory.id, body);
        showSnackbar('تم تحديث القسم بنجاح');
      } else {
        await mainStoreApi.createCategory(body);
        showSnackbar('تم إضافة القسم بنجاح');
      }
      
      handleCloseDialog();
      fetchCategories();
    } catch (err) {
      console.error('Error saving category:', err);
      showSnackbar('فشل في حفظ البيانات', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteClick = (category) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!categoryToDelete) return;

    try {
      setActionLoading(true);
      await mainStoreApi.deleteCategory(categoryToDelete.id);
      showSnackbar('تم حذف القسم بنجاح');
      fetchCategories();
    } catch (err) {
      console.error('Error deleting category:', err);
      showSnackbar('فشل في حذف القسم', 'error');
    } finally {
      setActionLoading(false);
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
    }
  };

  const filteredCategories = categories.filter(cat => {
    const name = cat.name?.ar || cat.name || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const mainCategories = filteredCategories.filter(c => !c.parent_id);
  const subCategories = filteredCategories.filter(c => c.parent_id);

  return (
    <PageContainer title="إدارة الأقسام" description="إدارة أقسام وفئات المتجر">
      <Breadcrumb title="الأقسام والفئات" items={BCrumb} />

      <Box>
        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                p: 2,
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
              }}
            >
              <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                    <CategoryIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>{mainCategories.length}</Typography>
                    <Typography variant="body2" color="text.secondary">الأقسام الرئيسية</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                p: 2,
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)`,
                border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
              }}
            >
              <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: theme.palette.success.main }}>
                    <FolderIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>{subCategories.length}</Typography>
                    <Typography variant="body2" color="text.secondary">الأقسام الفرعية</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                p: 2,
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.1)} 0%, ${alpha(theme.palette.info.main, 0.05)} 100%)`,
                border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
              }}
            >
              <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: theme.palette.info.main }}>
                    <CategoryIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>{categories.length}</Typography>
                    <Typography variant="body2" color="text.secondary">إجمالي الأقسام</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Toolbar */}
        <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems="center">
            <TextField
              placeholder="بحث عن قسم..."
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 300 }}
            />
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
              sx={{ borderRadius: 2 }}
            >
              إضافة قسم
            </Button>
          </Stack>
        </Paper>

        {/* Categories Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>جاري تحميل الأقسام...</Typography>
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>
          ) : categories.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CategoryIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">لا توجد أقسام بعد</Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()} sx={{ mt: 2 }}>
                إضافة قسم جديد
              </Button>
            </Box>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <TableCell>القسم</TableCell>
                    <TableCell>الوصف</TableCell>
                    <TableCell>النوع</TableCell>
                    <TableCell>عدد المنتجات</TableCell>
                    <TableCell>الحالة</TableCell>
                    <TableCell align="center">الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredCategories
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((category) => (
                      <TableRow key={category.id} hover>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Avatar
                              src={category.image}
                              variant="rounded"
                              sx={{ width: 40, height: 40, bgcolor: alpha(theme.palette.primary.main, 0.1) }}
                            >
                              <CategoryIcon color="primary" />
                            </Avatar>
                            <Typography fontWeight={600}>
                              {category.name?.ar || category.name}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 200 }}>
                            {category.description || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {category.parent_id ? (
                            <Chip label="فرعي" size="small" color="info" />
                          ) : (
                            <Chip label="رئيسي" size="small" color="primary" />
                          )}
                        </TableCell>
                        <TableCell>{category.product_count || 0}</TableCell>
                        <TableCell>
                          <Chip
                            label={category.enabled !== false ? 'مفعل' : 'معطل'}
                            color={category.enabled !== false ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="تعديل">
                            <IconButton size="small" color="info" onClick={() => handleOpenDialog(category)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف">
                            <IconButton size="small" color="error" onClick={() => handleDeleteClick(category)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredCategories.length}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                labelRowsPerPage="عدد الصفوف:"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} من ${count}`}
              />
            </>
          )}
        </Paper>
      </Box>

      {/* Add/Edit Category Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editingCategory ? 'تعديل القسم' : 'إضافة قسم جديد'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField 
              label="اسم القسم (عربي)" 
              fullWidth 
              value={formData.name_ar}
              onChange={(e) => setFormData({...formData, name_ar: e.target.value})}
            />
            <TextField 
              label="اسم القسم (إنجليزي)" 
              fullWidth 
              value={formData.name_en}
              onChange={(e) => setFormData({...formData, name_en: e.target.value})}
            />
            <TextField 
              label="الوصف" 
              fullWidth 
              multiline 
              rows={3} 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
            <TextField
              select
              label="القسم الأب (اختياري)"
              fullWidth
              value={formData.parent_id}
              onChange={(e) => setFormData({...formData, parent_id: e.target.value})}
              helperText="اتركه فارغاً إذا كان قسماً رئيسياً"
            >
              <MenuItem value="">بدون (قسم رئيسي)</MenuItem>
              {categories
                .filter(c => !c.parent_id && (!editingCategory || c.id !== editingCategory.id))
                .map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>
                    {cat.name?.ar || cat.name}
                  </MenuItem>
                ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">إلغاء</Button>
          <Button 
            variant="contained" 
            onClick={handleSave}
            disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            حفظ
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Typography>
            هل أنت متأكد من رغبتك في حذف هذا القسم؟
            {categoryToDelete && (
              <Box component="span" fontWeight="bold" sx={{ display: 'block', mt: 1 }}>
                {categoryToDelete.name?.ar || categoryToDelete.name}
              </Box>
            )}
            <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1 }}>
              تحذير: قد يتم حذف جميع المنتجات المرتبطة بهذا القسم أو فك ارتباطها.
            </Typography>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">إلغاء</Button>
          <Button 
            variant="contained" 
            color="error" 
            onClick={handleDeleteConfirm}
            disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={20} /> : <DeleteIcon />}
          >
            حذف
          </Button>
        </DialogActions>
      </Dialog>

      {/* Feedback Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default CategoriesList;
