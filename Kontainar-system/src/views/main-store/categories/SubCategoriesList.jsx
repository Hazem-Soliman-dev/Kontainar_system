import { useState, useEffect } from 'react';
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
  Search as SearchIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

const SubCategoriesList = () => {
  const theme = useTheme();

  const BCrumb = [
    { to: '/main-store/dashboard', title: 'لوحة التحكم' },
    { to: '/main-store/categories/main', title: 'الأقسام' },
    { title: 'الأقسام الفرعية' },
  ];

  const [subCategories, setSubCategories] = useState([]);
  const [parentCategories, setParentCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  // Dialog States
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    parent_id: '',
    description: '',
  });

  // Fetch sub-categories
  const fetchSubCategories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_BASE_URL}/v1/system/departments/sub`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });

      if (response.ok) {
        const data = await response.json();
        // DepartmentResource returns data directly, not wrapped in 'data' key
        const allCategories = data.data || data || [];
        // Filter sub-categories (those with parent_id)
        const subs = allCategories.filter((c) => c.parent_id);
        // Get parent categories for the dropdown
        const parents = allCategories.filter((c) => !c.parent_id);
        setSubCategories(subs);
        setParentCategories(parents);
      } else {
        // Mock data fallback
        setSubCategories([
          {
            id: 1,
            name: { ar: 'هواتف أندرويد', en: 'Android Phones' },
            parent: { name: { ar: 'هواتف ذكية' } },
            products_count: 25,
          },
          {
            id: 2,
            name: { ar: 'هواتف آيفون', en: 'iPhones' },
            parent: { name: { ar: 'هواتف ذكية' } },
            products_count: 18,
          },
          {
            id: 3,
            name: { ar: 'لابتوب ألعاب', en: 'Gaming Laptops' },
            parent: { name: { ar: 'أجهزة لابتوب' } },
            products_count: 12,
          },
        ]);
        setParentCategories([
          { id: 10, name: { ar: 'هواتف ذكية', en: 'Smartphones' } },
          { id: 11, name: { ar: 'أجهزة لابتوب', en: 'Laptops' } },
        ]);
      }
    } catch {
      // Error fetching sub-categories - use fallback data
      setSubCategories([
        {
          id: 1,
          name: { ar: 'هواتف أندرويد', en: 'Android Phones' },
          parent: { name: { ar: 'هواتف ذكية' } },
          products_count: 25,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubCategories();
  }, []);

  const handleOpenDialog = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name_ar: category.name || '',
        name_en: category.name_en || '',
        parent_id: category.parent_id || '',
        description: category.description || '',
      });
    } else {
      setEditingCategory(null);
      setFormData({ name_ar: '', name_en: '', parent_id: '', description: '' });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      setActionLoading(true);
      const token = localStorage.getItem('auth_token');
      const url = editingCategory
        ? `${API_BASE_URL}/v1/system/departments/${editingCategory.id}`
        : `${API_BASE_URL}/v1/system/departments`;

      const response = await fetch(url, {
        method: editingCategory ? 'PUT' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: { ar: formData.name_ar, en: formData.name_en },
          parent_id: formData.parent_id,
          description: formData.description,
        }),
      });

      if (response.ok) {
        setSnackbar({
          open: true,
          message: editingCategory ? 'تم تحديث الفئة بنجاح' : 'تمت إضافة الفئة بنجاح',
          severity: 'success',
        });
        fetchSubCategories();
      } else {
        const errorData = await response.json().catch(() => ({}));
        setSnackbar({
          open: true,
          message: errorData.message || 'حدث خطأ أثناء حفظ الفئة',
          severity: 'error',
        });
      }
    } catch {
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء حفظ الفئة',
        severity: 'error',
      });
    } finally {
      setActionLoading(false);
      setDialogOpen(false);
    }
  };

  const handleDeleteClick = (category) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      setActionLoading(true);
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_BASE_URL}/v1/system/departments/${categoryToDelete.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      if (response.ok) {
        setSnackbar({ open: true, message: 'تم حذف الفئة بنجاح', severity: 'success' });
        setSubCategories(subCategories.filter((c) => c.id !== categoryToDelete.id));
      } else {
        const errorData = await response.json().catch(() => ({}));
        setSnackbar({
          open: true,
          message: errorData.message || 'حدث خطأ أثناء حذف الفئة',
          severity: 'error',
        });
      }
    } catch {
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء حذف الفئة',
        severity: 'error',
      });
    } finally {
      setActionLoading(false);
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
    }
  };

  const filteredCategories = subCategories.filter((cat) => {
    const name = cat.name || cat.name_en || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <PageContainer title="الأقسام الفرعية" description="إدارة الأقسام الفرعية">
      <Breadcrumb title="الأقسام الفرعية" items={BCrumb} />

      <Box>
        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                p: 2,
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(
                  theme.palette.info.main,
                  0.1,
                )} 0%, ${alpha(theme.palette.info.main, 0.05)} 100%)`,
              }}
            >
              <CardContent sx={{ p: 0 }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar
                    sx={{
                      bgcolor: alpha(theme.palette.info.main, 0.1),
                      color: theme.palette.info.main,
                    }}
                  >
                    <CategoryIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>
                      {subCategories.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      إجمالي الأقسام الفرعية
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Toolbar */}
        <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems="center"
          >
            <TextField
              placeholder="بحث عن فئة فرعية..."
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
              إضافة فئة فرعية
            </Button>
          </Stack>
        </Paper>

        {/* Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <TableCell>اسم الفئة الفرعية</TableCell>
                    <TableCell>القسم الرئيسي</TableCell>
                    <TableCell>عدد المنتجات</TableCell>
                    <TableCell align="center">الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredCategories
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((cat) => (
                      <TableRow key={cat.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {cat.name || cat.name_en || ''}
                          </Typography>
                          {cat.name_en && (
                            <Typography variant="caption" color="text.secondary">
                              {cat.name_en}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={cat.parent?.name || cat.parent?.name_en || '-'}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>{cat.products_count || 0}</TableCell>
                        <TableCell align="center">
                          <Tooltip title="تعديل">
                            <IconButton
                              size="small"
                              color="info"
                              onClick={() => handleOpenDialog(cat)}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteClick(cat)}
                            >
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
              />
            </>
          )}
        </Paper>
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingCategory ? 'تعديل الفئة الفرعية' : 'إضافة فئة فرعية جديدة'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="اسم الفئة (عربي)"
              value={formData.name_ar}
              onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="اسم الفئة (إنجليزي)"
              value={formData.name_en}
              onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
            />
            <TextField
              select
              fullWidth
              label="القسم الرئيسي"
              value={formData.parent_id}
              onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
              required
            >
              {parentCategories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name || cat.name_en || ''}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="الوصف"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} color="inherit">
            إلغاء
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={20} /> : 'حفظ'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Typography>هل أنت متأكد من حذف هذه الفئة الفرعية؟</Typography>
          {categoryToDelete && (
            <Typography fontWeight="bold" sx={{ mt: 1 }}>
              {categoryToDelete.name || categoryToDelete.name_en || ''}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">
            إلغاء
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
            disabled={actionLoading}
          >
            حذف
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default SubCategoriesList;
