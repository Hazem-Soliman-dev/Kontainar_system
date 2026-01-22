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
  Breadcrumbs,
  Link,
  Toolbar,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Avatar,
  LinearProgress,
  Checkbox,
  TableSortLabel,
  Card,
  CardContent,
} from '@mui/material';
import {
  Add as AddIcon,
  EditOutlined as EditIcon,
  DeleteOutline as DeleteIcon,
  VisibilityOutlined as ViewIcon,
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  CheckCircleOutline as CheckCircleIcon,
  TrendingUp as TrendingUpIcon,
  Store as StoreIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import AddModal from '../../../../components/shared/AddModal';
import storeTypesAPI from '../../../../api/system/storeTypes';

const StoreTypesManager = () => {
  // State management
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedStoreType, setSelectedStoreType] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [storeTypes, setStoreTypes] = useState([]);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    nameEn: '',
    description: '',
    descriptionEn: '',
    status: 'active',
    displayOrder: 0,
  });

  // تحميل البيانات عند التحميل
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await storeTypesAPI.getAll();
      // StoreTypeResource::collection() يعيد البيانات مباشرة كمصفوفة
      let storeTypesData = [];
      if (Array.isArray(response)) {
        storeTypesData = response;
      } else if (response.success && response.data) {
        storeTypesData = Array.isArray(response.data) ? response.data : response.data.data || [];
      } else if (response.data && Array.isArray(response.data)) {
        storeTypesData = response.data;
      }

      // تحويل البيانات من API إلى الشكل المتوقع في المكون
      const formattedData = storeTypesData.map((st) => ({
        id: st.id,
        code: st.code,
        name: st.name,
        nameEn: st.name_en || '',
        description: st.description || '',
        descriptionEn: st.description_en || '',
        status: st.enabled ? 'active' : 'inactive',
        displayOrder: st.sort_order || 0,
        createdAt: st.created_at,
        updatedAt: st.updated_at,
      }));
      setStoreTypes(formattedData);
    } catch (error) {
      console.error('Error loading store types:', error);
      setError('خطأ في تحميل البيانات');
      setStoreTypes([]);
    } finally {
      setLoading(false);
    }
  };

  // الاستماع لتحديثات أنواع المتاجر
  useEffect(() => {
    const handleStoreTypesUpdate = () => {
      loadData();
    };

    window.addEventListener('storeTypesUpdated', handleStoreTypesUpdate);
    return () => {
      window.removeEventListener('storeTypesUpdated', handleStoreTypesUpdate);
    };
  }, []);

  const notify = (title, message) => {
    setSnackbar({
      open: true,
      message: `${title}: ${message}`,
      severity: 'success',
    });
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedItems(filteredData.map((item) => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter((item) => item !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const handleView = (storeType) => {
    setSelectedStoreType(storeType);
    setOpenViewDialog(true);
  };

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

  const handleEdit = (storeType) => {
    setSelectedStoreType(storeType);
    setFormData({
      code: storeType.code || '',
      name: storeType.name || '',
      nameEn: storeType.nameEn || '',
      description: storeType.description || '',
      descriptionEn: storeType.descriptionEn || '',
      status: storeType.status || 'active',
      displayOrder: storeType.displayOrder || 0,
    });
    setOpenDialog(true);
  };

  const handleDelete = (storeType) => {
    setSelectedStoreType(storeType);
    setOpenDeleteDialog(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم نوع المتجر',
        severity: 'error',
      });
      return;
    }

    // توليد الكود تلقائياً إذا لم يكن موجوداً أو كان فارغاً
    let finalCode = formData.code;
    if (!finalCode || finalCode.trim() === '') {
      finalCode = generateCodeFromName(formData.nameEn || formData.name);

      // إذا كان الكود المولد فارغاً، استخدم timestamp
      if (!finalCode || finalCode.trim() === '') {
        finalCode = `store_type_${Date.now()}`;
      }
    } else {
      // تنظيف الكود المدخل يدوياً
      finalCode = finalCode
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '_');
    }

    setLoading(true);

    try {
      // تحضير البيانات للـ API
      const storeTypeData = {
        code: selectedStoreType ? selectedStoreType.code : finalCode, // الحفاظ على الكود الأصلي عند التعديل
        name: formData.name,
        name_en: formData.nameEn || null,
        description: formData.description || null,
        description_en: formData.descriptionEn || null,
        enabled: formData.status === 'active',
        sort_order: formData.displayOrder || 0,
      };

      let response;
      if (selectedStoreType) {
        // تحديث
        response = await storeTypesAPI.update(selectedStoreType.id, storeTypeData);
      } else {
        // إضافة جديد
        response = await storeTypesAPI.create(storeTypeData);
      }

      if (response.success) {
        notify(
          selectedStoreType ? 'تحديث نوع المتجر' : 'إضافة نوع متجر',
          selectedStoreType ? 'تم تحديث نوع المتجر بنجاح' : 'تم إضافة نوع المتجر بنجاح',
        );

        // إرسال event لتحديث القوائم
        window.dispatchEvent(new Event('storeTypesUpdated'));

        setOpenDialog(false);
        setFormData({
          code: '',
          name: '',
          nameEn: '',
          description: '',
          descriptionEn: '',
          status: 'active',
          displayOrder: 0,
        });
        setSelectedStoreType(null);
        await loadData();
      } else {
        setSnackbar({
          open: true,
          message: response.message || 'حدث خطأ أثناء حفظ نوع المتجر',
          severity: 'error',
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حفظ نوع المتجر',
        severity: 'error',
      });
      console.error('Error saving store type:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      const response = await storeTypesAPI.delete(selectedStoreType.id);
      if (response.success) {
        notify('حذف نوع المتجر', 'تم حذف نوع المتجر بنجاح');
        window.dispatchEvent(new Event('storeTypesUpdated'));
        setOpenDeleteDialog(false);
        setSelectedStoreType(null);
        await loadData();
      } else {
        setSnackbar({
          open: true,
          message: response.message || 'حدث خطأ أثناء حذف نوع المتجر',
          severity: 'error',
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حذف نوع المتجر',
        severity: 'error',
      });
      console.error('Error deleting store type:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      default:
        return 'default';
    }
  };

  const filteredData = storeTypes.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nameEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedData = [...filteredData].sort((a, b) => {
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

  // Stats
  const totalStoreTypes = storeTypes.length;
  const activeStoreTypes = storeTypes.filter((st) => st.status === 'active').length;
  const inactiveStoreTypes = storeTypes.filter((st) => st.status === 'inactive').length;

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom color="primary.main">
          مدير أنواع المتاجر
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          إدارة أنواع المتاجر المختلفة (شنط، اكسسوارات، الكترونيات، شيش فيب، إلخ)
        </Typography>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mt: 1 }}>
          <Link color="inherit" href="/system">
            <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            لوحة التحكم
          </Link>
          <Link color="inherit" href="/system/catalog">
            الكتالوج
          </Link>
          <Typography color="text.primary">مدير أنواع المتاجر</Typography>
        </Breadcrumbs>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(25, 118, 210, 0.05) 100%)',
              border: '1px solid rgba(25, 118, 210, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(25, 118, 210, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48, mr: 2 }}>
                  <StoreIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                {totalStoreTypes}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                إجمالي أنواع المتاجر
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.05) 100%)',
              border: '1px solid rgba(76, 175, 80, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(76, 175, 80, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', width: 48, height: 48, mr: 2 }}>
                  <CheckCircleIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main', mb: 1 }}>
                {activeStoreTypes}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                أنواع المتاجر النشطة
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(255, 152, 0, 0.1) 0%, rgba(255, 152, 0, 0.05) 100%)',
              border: '1px solid rgba(255, 152, 0, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(255, 152, 0, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', width: 48, height: 48, mr: 2 }}>
                  <TrendingUpIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'warning.main', mb: 1 }}>
                {inactiveStoreTypes}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                أنواع المتاجر غير النشطة
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              label="البحث في أنواع المتاجر"
              size="small"
              placeholder="البحث في أنواع المتاجر..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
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
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button
              variant="outlined"
              size="small"
              fullWidth
              startIcon={<FilterIcon />}
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
            >
              إعادة تعيين
            </Button>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              fullWidth
              onClick={() => {
                setSelectedStoreType(null);
                setFormData({
                  code: '',
                  name: '',
                  nameEn: '',
                  description: '',
                  descriptionEn: '',
                  status: 'active',
                  displayOrder: 0,
                });
                setOpenDialog(true);
              }}
            >
              إضافة نوع متجر
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper>
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1 }}>
            قائمة أنواع المتاجر
          </Typography>
          {selectedItems.length > 0 && (
            <Button
              size="small"
              color="error"
              onClick={() => {
                notify('حذف جماعي', `تم حذف ${selectedItems.length} نوع متجر`);
                setSelectedItems([]);
              }}
            >
              حذف المحدد ({selectedItems.length})
            </Button>
          )}
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 2 }}>
            <LinearProgress />
            {[...Array(5)].map((_, index) => (
              <Skeleton key={index} height={60} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : error ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="error">خطأ في تحميل أنواع المتاجر. يرجى المحاولة مرة أخرى.</Alert>
          </Box>
        ) : sortedData.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="info">لم يتم العثور على أنواع متاجر. أضف أول نوع متجر.</Alert>
          </Box>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedItems.length === sortedData.length && sortedData.length > 0}
                      indeterminate={
                        selectedItems.length > 0 && selectedItems.length < sortedData.length
                      }
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'code'}
                      direction={sortBy === 'code' ? sortOrder : 'asc'}
                      onClick={() => handleSort('code')}
                    >
                      الكود
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'name'}
                      direction={sortBy === 'name' ? sortOrder : 'asc'}
                      onClick={() => handleSort('name')}
                    >
                      اسم نوع المتجر
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>الوصف</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'displayOrder'}
                      direction={sortBy === 'displayOrder' ? sortOrder : 'asc'}
                      onClick={() => handleSort('displayOrder')}
                    >
                      ترتيب العرض
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'status'}
                      direction={sortBy === 'status' ? sortOrder : 'asc'}
                      onClick={() => handleSort('status')}
                    >
                      الحالة
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedItems.includes(item.id)}
                          onChange={() => handleSelectItem(item.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {item.code}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2">{item.name}</Typography>
                          {item.nameEn && (
                            <Typography variant="caption" color="text.secondary">
                              {item.nameEn}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                          {item.description || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{item.displayOrder || 0}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={item.status === 'active' ? 'نشط' : 'غير نشط'}
                          size="small"
                          color={getStatusColor(item.status)}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Tooltip title="عرض التفاصيل" arrow>
                            <IconButton size="small" onClick={() => handleView(item)}>
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="تعديل نوع المتجر" arrow>
                            <IconButton size="small" onClick={() => handleEdit(item)}>
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف نوع المتجر" arrow>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(item)}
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
              count={sortedData.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Add/Edit Dialog */}
      <AddModal
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setSelectedStoreType(null);
          setFormData({
            code: '',
            name: '',
            nameEn: '',
            description: '',
            descriptionEn: '',
            status: 'active',
            displayOrder: 0,
          });
        }}
        onSave={handleSave}
        loading={loading}
        titleAr={selectedStoreType ? 'تعديل نوع المتجر' : 'إضافة نوع متجر جديد'}
        titleEn={selectedStoreType ? 'Edit Store Type' : 'Add New Store Type'}
        maxWidth="md"
      >
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* حقل الكود - يظهر فقط عند التعديل */}
          {selectedStoreType && (
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="كود نوع المتجر"
                value={formData.code}
                helperText="لا يمكن تغيير الكود عند التعديل"
                disabled
                InputProps={{
                  readOnly: true,
                }}
              />
            </Grid>
          )}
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
                  let newCode = prev.code;
                  if (!newCode || newCode.trim() === '' || !selectedStoreType) {
                    newCode = generateCodeFromName(prev.nameEn || newName);
                  }
                  return { ...prev, name: newName, code: newCode };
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
                  let newCode = prev.code;
                  if (!newCode || newCode.trim() === '' || !selectedStoreType) {
                    newCode = generateCodeFromName(newNameEn || prev.name);
                  }
                  return { ...prev, nameEn: newNameEn, code: newCode };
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

      {/* Delete Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>حذف نوع المتجر</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            هل أنت متأكد من حذف هذا النوع من المتاجر؟
          </Typography>
          {selectedStoreType && (
            <Box sx={{ p: 2, borderRadius: 1, bgcolor: 'action.hover' }}>
              <Typography variant="subtitle2">{selectedStoreType.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedStoreType.description || 'لا يوجد وصف'}
              </Typography>
            </Box>
          )}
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

      {/* View Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>تفاصيل نوع المتجر</DialogTitle>
        <DialogContent>
          {selectedStoreType && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 60, height: 60, mr: 2 }}>
                    <StoreIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{selectedStoreType.name}</Typography>
                    {selectedStoreType.nameEn && (
                      <Typography variant="body2" color="text.secondary">
                        {selectedStoreType.nameEn}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" gutterBottom>
                  الكود
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedStoreType.code}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" gutterBottom>
                  الحالة
                </Typography>
                <Chip
                  label={selectedStoreType.status === 'active' ? 'نشط' : 'غير نشط'}
                  size="small"
                  color={getStatusColor(selectedStoreType.status)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" gutterBottom>
                  ترتيب العرض
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedStoreType.displayOrder || 0}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" gutterBottom>
                  الوصف
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedStoreType.description || 'لا يوجد وصف'}
                </Typography>
                {selectedStoreType.descriptionEn && (
                  <>
                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                      Description (English)
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedStoreType.descriptionEn}
                    </Typography>
                  </>
                )}
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewDialog(false)}>إغلاق</Button>
        </DialogActions>
      </Dialog>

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
    </Box>
  );
};

export default StoreTypesManager;
