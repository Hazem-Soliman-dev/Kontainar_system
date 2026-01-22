import React, { useState, useEffect, useMemo } from 'react';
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
  Toolbar,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Divider,
  Stack,
  Avatar,
  Checkbox,
  TableSortLabel,
  ListItemText,
  LinearProgress,
  Skeleton,
  Drawer,
  List,
  ListItem,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Add as AddIcon,
  EditOutlined as EditIcon,
  DeleteOutline as DeleteIcon,
  VisibilityOutlined as ViewIcon,
  Search as SearchIcon,
  Save as SaveIcon,
  Store as StoreIcon,
  CheckCircleOutline as CheckIcon,
  Download as DownloadIcon,
  AttachMoney as AttachMoneyIcon,
  Refresh as RefreshIcon,
  ShoppingCart as ShoppingCartIcon,
  Inventory as InventoryIcon,
} from '@mui/icons-material';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/shared/breadcrumb/Breadcrumb';
import * as mainStoreApi from '../../../../services/mainStoreApi';

const BCrumb = [
  {
    to: '/main-store',
    title: 'الرئيسية',
  },
  {
    to: '/main-store/substores/list',
    title: 'قائمة المتاجر الفرعية',
  },
];

const SubstoresList = () => {
  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [subStores, setSubStores] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    code: '',
    status: 'active',
    description: '',
    descriptionEn: '',
  });

  // Fallback to localStorage for demo/offline mode
  const loadFromLocalStorage = () => {
    try {
      const stored = localStorage.getItem('subStoresData');
      if (stored) {
        const parsed = JSON.parse(stored);
        setSubStores(parsed);
      } else {
        setSubStores([]);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      setSubStores([]);
    }
  };

  // تحميل المتاجر الفرعية من API
  const loadSubStores = async () => {
    try {
      setLoading(true);
      const response = await mainStoreApi.getSubStores();
      const stores = response.data || response || [];
      
      // Transform API data to component format
      const formattedStores = stores.map(store => ({
        id: store.id,
        name: store.name || store.store_name || '',
        nameEn: store.name_en || store.nameEn || '',
        code: store.code || store.store_code || '',
        status: store.status || 'active',
        description: store.description || '',
        descriptionEn: store.description_en || store.descriptionEn || '',
        totalProducts: store.total_products || store.totalProducts || 0,
        totalOrders: store.total_orders || store.totalOrders || 0,
        totalRevenue: parseFloat(store.total_revenue || store.totalRevenue || 0),
        createdAt: store.created_at || store.createdAt,
      }));
      
      setSubStores(formattedStores);
      // Also save to localStorage for offline access
      localStorage.setItem('subStoresData', JSON.stringify(formattedStores));
    } catch (error) {
      console.error('Error loading sub stores from API, falling back to localStorage:', error);
      loadFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubStores();

    // الاستماع لتحديثات المتاجر الفرعية
    const handleSubStoresUpdate = () => {
      loadSubStores();
    };

    window.addEventListener('subStoresUpdated', handleSubStoresUpdate);
    return () => {
      window.removeEventListener('subStoresUpdated', handleSubStoresUpdate);
    };
  }, []);

  // Stats are now loaded directly from API in loadSubStores()

  // فلترة وترتيب المتاجر
  const filteredAndSortedStores = useMemo(() => {
    let filtered = subStores.filter((store) => {
      const matchesSearch =
        (store.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (store.nameEn || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (store.code || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || store.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    // ترتيب المتاجر
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [subStores, searchTerm, statusFilter, sortBy, sortOrder]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedItems(filteredAndSortedStores.map((store) => store.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const handleView = (store) => {
    setSelectedStore(store);
    setOpenViewDialog(true);
  };

  const handleEdit = (store) => {
    setSelectedStore(store);
    setFormData({
      name: store.name || '',
      nameEn: store.nameEn || '',
      code: store.code || '',
      status: store.status || 'active',
      description: store.description || '',
      descriptionEn: store.descriptionEn || '',
    });
    setOpenDialog(true);
  };

  const handleDelete = (store) => {
    setSelectedStore(store);
    setOpenDeleteDialog(true);
  };

  const handleSave = async () => {
    setLoading(true);

    try {
      // Prepare data for API
      const apiData = {
        name: formData.name,
        name_en: formData.nameEn,
        code: formData.code,
        status: formData.status,
        description: formData.description,
        description_en: formData.descriptionEn,
      };

      if (selectedStore) {
        // تعديل متجر موجود via API
        await mainStoreApi.updateSubStore(selectedStore.id, apiData);
      } else {
        // إضافة متجر جديد via API
        await mainStoreApi.createSubStore(apiData);
      }

      // Refresh list from API
      await loadSubStores();
      window.dispatchEvent(new Event('subStoresUpdated'));

      setOpenDialog(false);
      setSelectedStore(null);
      setFormData({
        name: '',
        nameEn: '',
        code: '',
        status: 'active',
        description: '',
        descriptionEn: '',
      });
      setSnackbar({
        open: true,
        message: selectedStore ? 'تم تحديث المتجر بنجاح' : 'تم إضافة المتجر بنجاح',
        severity: 'success',
      });
    } catch (error) {
      console.error('Error saving store:', error);
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حفظ المتجر',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);

    try {
      // Delete via API
      await mainStoreApi.deleteSubStore(selectedStore.id);
      
      // Refresh list from API
      await loadSubStores();
      window.dispatchEvent(new Event('subStoresUpdated'));

      setOpenDeleteDialog(false);
      setSelectedStore(null);
      setSnackbar({
        open: true,
        message: 'تم حذف المتجر بنجاح',
        severity: 'success',
      });
    } catch (error) {
      console.error('Error deleting store:', error);
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حذف المتجر',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadSubStores();
      setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'فشل تحديث البيانات', severity: 'error' });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(subStores, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `substores-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setSnackbar({ open: true, message: 'تم تصدير البيانات بنجاح', severity: 'success' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      case 'maintenance':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      active: 'نشط',
      inactive: 'غير نشط',
      maintenance: 'صيانة',
    };
    return labels[status] || status;
  };

  const stats = useMemo(() => {
    const totalStores = subStores.length;
    const activeStores = subStores.filter((s) => s.status === 'active').length;
    const totalProducts = subStores.reduce((sum, s) => sum + (s.totalProducts || 0), 0);
    const totalRevenue = subStores.reduce((sum, s) => sum + (s.totalRevenue || 0), 0);

    return {
      totalStores,
      activeStores,
      totalProducts,
      totalRevenue,
    };
  }, [subStores]);

  return (
    <PageContainer title="قائمة المتاجر الفرعية" description="إدارة شاملة للمتاجر الفرعية">
      <Breadcrumb title="قائمة المتاجر الفرعية" items={BCrumb} />

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.primary.main,
                0.08,
              )} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: theme.palette.primary.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <StoreIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {stats.totalStores}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي المتاجر
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.success.main,
                0.08,
              )} 0%, ${alpha(theme.palette.success.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.success.main, 0.1),
                  color: theme.palette.success.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <CheckIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {stats.activeStores}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                المتاجر النشطة
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.info.main,
                0.08,
              )} 0%, ${alpha(theme.palette.info.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.info.main, 0.1),
                  color: theme.palette.info.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <InventoryIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {stats.totalProducts}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي المنتجات
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.warning.main,
                0.08,
              )} 0%, ${alpha(theme.palette.warning.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.warning.main, 0.1),
                  color: theme.palette.warning.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <AttachMoneyIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {stats.totalRevenue.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي الإيرادات (ر.س)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="البحث في المتاجر..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>الحالة</InputLabel>
              <Select
                value={statusFilter}
                label="الحالة"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="active">نشط</MenuItem>
                <MenuItem value="inactive">غير نشط</MenuItem>
                <MenuItem value="maintenance">صيانة</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                تحديث
              </Button>
              <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExport}>
                تصدير
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setSelectedStore(null);
                  setFormData({
                    name: '',
                    nameEn: '',
                    code: '',
                    status: 'active',
                    description: '',
                    descriptionEn: '',
                  });
                  setOpenDialog(true);
                }}
              >
                إضافة متجر
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Stores Table */}
      <Paper>
        <Toolbar sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ flex: 1 }}>
            قائمة المتاجر الفرعية ({filteredAndSortedStores.length})
          </Typography>
          {selectedItems.length > 0 && (
            <Chip label={`${selectedItems.length} متجر محدد`} color="primary" sx={{ mr: 2 }} />
          )}
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress sx={{ mb: 2 }} />
            {[...Array(5)].map((_, index) => (
              <Skeleton key={index} height={80} sx={{ mb: 2 }} />
            ))}
          </Box>
        ) : filteredAndSortedStores.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <StoreIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              لا توجد متاجر فرعية
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              قم بإضافة متجر فرعي جديد
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setSelectedStore(null);
                setFormData({
                  name: '',
                  nameEn: '',
                  code: '',
                  status: 'active',
                  description: '',
                  descriptionEn: '',
                });
                setOpenDialog(true);
              }}
            >
              إضافة متجر
            </Button>
          </Box>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={
                        selectedItems.length === filteredAndSortedStores.length &&
                        filteredAndSortedStores.length > 0
                      }
                      indeterminate={
                        selectedItems.length > 0 &&
                        selectedItems.length < filteredAndSortedStores.length
                      }
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'name'}
                      direction={sortBy === 'name' ? sortOrder : 'asc'}
                      onClick={() => handleSort('name')}
                    >
                      اسم المتجر
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>الكود</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'status'}
                      direction={sortBy === 'status' ? sortOrder : 'asc'}
                      onClick={() => handleSort('status')}
                    >
                      الحالة
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>المنتجات</TableCell>
                  <TableCell>الطلبات</TableCell>
                  <TableCell>الإيرادات</TableCell>
                  <TableCell align="right">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAndSortedStores
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((store) => (
                    <TableRow key={store.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedItems.includes(store.id)}
                          onChange={() => handleSelectItem(store.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.light' }}>
                            <StoreIcon />
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {store.name || store.nameEn || 'بدون اسم'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {store.nameEn || store.name || ''}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {store.code || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(store.status)}
                          size="small"
                          color={getStatusColor(store.status)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {(store.totalProducts || 0).toLocaleString('en-US')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {(store.totalOrders || 0).toLocaleString('en-US')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
                          {(store.totalRevenue || 0).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{' '}
                          ر.س
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="عرض التفاصيل">
                            <IconButton size="small" onClick={() => handleView(store)}>
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="تعديل">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleEdit(store)}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(store)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredAndSortedStores.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        disableEnforceFocus
        disableAutoFocus
        disableRestoreFocus
      >
        <DialogTitle>{selectedStore ? 'تعديل المتجر' : 'إضافة متجر جديد'}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="اسم المتجر (عربي)"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="اسم المتجر (إنجليزي)"
                value={formData.nameEn}
                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="كود المتجر"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                helperText="كود فريد للمتجر (مثل: electronics, mobile)"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>الحالة</InputLabel>
                <Select
                  value={formData.status}
                  label="الحالة"
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <MenuItem value="active">نشط</MenuItem>
                  <MenuItem value="inactive">غير نشط</MenuItem>
                  <MenuItem value="maintenance">صيانة</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="الوصف (عربي)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="الوصف (إنجليزي)"
                value={formData.descriptionEn}
                onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => {
              setOpenDialog(false);
              setSelectedStore(null);
              setFormData({
                name: '',
                nameEn: '',
                code: '',
                status: 'active',
                description: '',
                descriptionEn: '',
              });
            }}
          >
            إلغاء
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={loading}
            startIcon={<SaveIcon />}
          >
            {loading ? 'جاري الحفظ...' : 'حفظ'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        maxWidth="xs"
        fullWidth
        disableEnforceFocus
        disableAutoFocus
        disableRestoreFocus
      >
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="body1" gutterBottom>
              هل أنت متأكد من حذف هذا المتجر؟
            </Typography>
            <Typography variant="body2" color="error" fontWeight={600}>
              {selectedStore?.name || selectedStore?.nameEn || 'المتجر'}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
              لا يمكن التراجع عن هذا الإجراء
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>إلغاء</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
            disabled={loading}
          >
            {loading ? 'جاري الحذف...' : 'حذف'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Drawer */}
      <Drawer
        anchor="right"
        open={openViewDialog}
        onClose={() => {
          if (document.activeElement) {
            document.activeElement.blur();
          }
          const root = document.getElementById('root');
          if (root) {
            root.removeAttribute('aria-hidden');
          }
          setOpenViewDialog(false);
        }}
        ModalProps={{
          onExited: () => {
            const root = document.getElementById('root');
            if (root) {
              root.removeAttribute('aria-hidden');
            }
            document.body.focus();
          },
        }}
        sx={{ '& .MuiDrawer-paper': { width: 500 } }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            تفاصيل المتجر
          </Typography>
          {selectedStore && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ width: 60, height: 60, mr: 2, bgcolor: 'primary.main' }}>
                  <StoreIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedStore.name || selectedStore.nameEn || 'بدون اسم'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedStore.code || '-'}
                  </Typography>
                </Box>
              </Box>
              <Divider sx={{ my: 2 }} />
              <List dense>
                <ListItem>
                  <ListItemText primary="اسم المتجر (عربي)" secondary={selectedStore.name || '-'} />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="اسم المتجر (إنجليزي)"
                    secondary={selectedStore.nameEn || '-'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText primary="كود المتجر" secondary={selectedStore.code || '-'} />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="الحالة"
                    secondary={
                      <Chip
                        label={getStatusLabel(selectedStore.status)}
                        size="small"
                        color={getStatusColor(selectedStore.status)}
                      />
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="الوصف (عربي)"
                    secondary={selectedStore.description || '-'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="الوصف (إنجليزي)"
                    secondary={selectedStore.descriptionEn || '-'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="عدد المنتجات"
                    secondary={(selectedStore.totalProducts || 0).toLocaleString('en-US')}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="عدد الطلبات"
                    secondary={(selectedStore.totalOrders || 0).toLocaleString('en-US')}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="إجمالي الإيرادات"
                    secondary={
                      (selectedStore.totalRevenue || 0).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }) + ' ر.س'
                    }
                  />
                </ListItem>
                {selectedStore.createdAt && (
                  <ListItem>
                    <ListItemText
                      primary="تاريخ الإنشاء"
                      secondary={new Date(selectedStore.createdAt).toLocaleString('en-US', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    />
                  </ListItem>
                )}
              </List>
            </Box>
          )}
        </Box>
      </Drawer>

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
    </PageContainer>
  );
};

export default SubstoresList;
