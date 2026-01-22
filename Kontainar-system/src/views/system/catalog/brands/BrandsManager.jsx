import { useState, useEffect, useRef } from 'react';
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
  Business as BusinessIcon,
  Public as PublicIcon,
  CloudUpload as CloudUploadIcon,
  Upload as UploadIcon,
} from '@mui/icons-material';
import { useTheme, alpha } from '@mui/material/styles';
import AddModal from '../../../../components/shared/AddModal';
import brandsAPI from '../../../../api/system/brands';

const BrandsManager = () => {
  const theme = useTheme();
  // State management
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    logo: '',
    status: 'Active',
  });

  // State للعلامات التجارية من API
  const [brands, setBrands] = useState([]);

  const countries = [
    { ar: 'الولايات المتحدة', en: 'United States' },
    { ar: 'ألمانيا', en: 'Germany' },
    { ar: 'إيطاليا', en: 'Italy' },
    { ar: 'اليابان', en: 'Japan' },
    { ar: 'كوريا الجنوبية', en: 'South Korea' },
    { ar: 'الصين', en: 'China' },
    { ar: 'المملكة المتحدة', en: 'United Kingdom' },
    { ar: 'فرنسا', en: 'France' },
    { ar: 'كندا', en: 'Canada' },
    { ar: 'أستراليا', en: 'Australia' },
  ];

  // تحميل البيانات من API
  useEffect(() => {
    loadBrands();
  }, []);

  // الاستماع لتحديثات العلامات التجارية
  useEffect(() => {
    const handleBrandsUpdate = () => {
      loadBrands();
    };
    window.addEventListener('brandsUpdated', handleBrandsUpdate);
    return () => {
      window.removeEventListener('brandsUpdated', handleBrandsUpdate);
    };
  }, []);

  // إزالة aria-hidden من root عند فتح Dialogs
  useEffect(() => {
    if (openViewDialog || openDeleteDialog) {
      // استخدام setTimeout لضمان تنفيذ الكود بعد أن يضيف MUI aria-hidden
      const timer = setTimeout(() => {
        const root = document.getElementById('root');
        if (root && root.hasAttribute('aria-hidden')) {
          root.removeAttribute('aria-hidden');
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [openViewDialog, openDeleteDialog]);

  // تحميل العلامات التجارية من API
  const loadBrands = async () => {
    setLoading(true);
    try {
      const response = await brandsAPI.getAll();
      // BrandResource::collection() يعيد البيانات مباشرة كمصفوفة
      let brandsData = [];
      if (Array.isArray(response)) {
        brandsData = response;
      } else if (response.success && response.data) {
        brandsData = Array.isArray(response.data) ? response.data : response.data.data || [];
      } else if (response.data && Array.isArray(response.data)) {
        brandsData = response.data;
      }

      // تحويل البيانات من API إلى الشكل المتوقع
      const formattedData = brandsData.map((brand) => ({
        id: brand.id,
        name: brand.name,
        nameEn: brand.name_en || '',
        description: brand.description || '',
        descriptionEn: brand.description_en || '',
        logo: brand.logo || '',
        status: brand.enabled ? 'Active' : 'Inactive',
        country: '',
        countryEn: '',
        website: '',
        founded: '',
        products: 0,
        revenue: 0,
        lastUpdated: brand.updated_at || new Date().toISOString().split('T')[0],
        categories: [],
        socialMedia: {
          facebook: '',
          twitter: '',
          instagram: '',
        },
        featured: false,
        warranty: false,
        supportEmail: '',
        supportPhone: '',
        createdAt: brand.created_at,
        updatedAt: brand.updated_at,
      }));
      setBrands(formattedData);
    } catch {
      setError('خطأ في تحميل البيانات');
      setBrands([]);
    } finally {
      setLoading(false);
    }
  };

  const notify = (action, details) => {
    setSnackbar({
      open: true,
      message: `تم تنفيذ: ${action} - ${details}`,
      severity: 'success',
    });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectItem = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (selectedItems.length === brands.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(brands.map((item) => item.id));
    }
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const handleView = (brand, event) => {
    // إزالة focus من العنصر الذي تم الضغط عليه
    if (event && event.currentTarget && event.currentTarget.blur) {
      event.currentTarget.blur();
    }
    // إزالة focus من أي عنصر نشط
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    // إزالة aria-hidden من root إذا كان موجوداً قبل فتح Dialog
    setTimeout(() => {
      const root = document.getElementById('root');
      if (root && root.hasAttribute('aria-hidden')) {
        root.removeAttribute('aria-hidden');
      }
    }, 0);
    setSelectedBrand(brand);
    setOpenViewDialog(true);
  };

  const handleEdit = (brand) => {
    setSelectedBrand(brand);
    setFormData({
      name: brand.name || '',
      nameEn: brand.nameEn || '',
      logo: brand.logo || '',
      status: brand.status || 'Active',
    });
    setOpenDialog(true);
  };

  const handleDelete = (brand) => {
    setSelectedBrand(brand);
    setOpenDeleteDialog(true);
  };

  const handleBulkDelete = async () => {
    if (selectedItems.length === 0) {
      return;
    }

    setLoading(true);
    try {
      // حذف جميع العلامات التجارية المحددة
      const deletePromises = selectedItems.map((id) => brandsAPI.delete(id));
      const results = await Promise.allSettled(deletePromises);

      // حساب عدد العلامات التجارية المحذوفة بنجاح
      const successCount = results.filter(
        (result) => result.status === 'fulfilled' && result.value?.success,
      ).length;
      const failedCount = selectedItems.length - successCount;

      // إرسال event لتحديث القوائم
      window.dispatchEvent(new CustomEvent('brandsUpdated'));

      // إعادة تحميل العلامات التجارية
      await loadBrands();

      // إفراغ قائمة العلامات التجارية المحددة
      setSelectedItems([]);

      // عرض رسالة النجاح أو الخطأ
      if (failedCount === 0) {
        notify('حذف جماعي', `تم حذف ${successCount} علامة تجارية بنجاح`);
      } else if (successCount > 0) {
        notify(
          'حذف جماعي',
          `تم حذف ${successCount} علامة تجارية، فشل حذف ${failedCount} علامة تجارية`,
        );
      } else {
        setSnackbar({
          open: true,
          message: 'فشل حذف جميع العلامات التجارية المحددة',
          severity: 'error',
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حذف العلامات التجارية المحددة',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // معالجة رفع صورة الشعار
  const handleLogoUpload = (file) => {
    // التحقق من نوع الملف
    if (!file.type.startsWith('image/')) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار ملف صورة صحيح',
        severity: 'error',
      });
      return;
    }

    // التحقق من حجم الملف (5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setSnackbar({
        open: true,
        message: 'حجم الصورة يجب أن يكون أقل من 5MB',
        severity: 'error',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64String = e.target.result;
      setFormData((prev) => ({
        ...prev,
        logo: base64String,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم العلامة التجارية',
        severity: 'error',
      });
      return;
    }

    setLoading(true);
    try {
      // تحضير البيانات للإرسال إلى API
      const brandData = {
        name: formData.name,
        name_en: formData.nameEn || null,
        logo: formData.logo || null,
        enabled: formData.status === 'Active',
      };

      let response;
      if (selectedBrand) {
        // تحديث
        response = await brandsAPI.update(selectedBrand.id, brandData);
      } else {
        // إضافة جديد
        response = await brandsAPI.create(brandData);
      }

      if (response.success) {
        window.dispatchEvent(new CustomEvent('brandsUpdated'));
        setOpenDialog(false);
        setFormData({
          name: '',
          nameEn: '',
          logo: '',
          status: 'Active',
        });
        setSelectedBrand(null);
        notify(
          'حفظ العلامة التجارية',
          selectedBrand ? 'تم تحديث العلامة التجارية' : 'تم إضافة العلامة التجارية',
        );
        await loadBrands();
      } else {
        setSnackbar({
          open: true,
          message: response.message || 'حدث خطأ أثناء حفظ العلامة التجارية',
          severity: 'error',
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حفظ العلامة التجارية',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'success';
      case 'Inactive':
        return 'error';
      default:
        return 'default';
    }
  };

  const filteredData = brands.filter((item) => {
    const matchesSearch =
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nameEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.descriptionEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.countryEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.website?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || item.status?.toLowerCase() === statusFilter.toLowerCase();
    const matchesCountry = countryFilter === 'all' || item.country === countryFilter;
    return matchesSearch && matchesStatus && matchesCountry;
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

  const renderStatsCards = () => (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Card
          sx={{
            p: 3,
            textAlign: 'center',
            background: `linear-gradient(135deg, ${alpha(
              theme.palette.primary.main,
              0.1,
            )} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
            border: '1px solid',
            borderColor: alpha(theme.palette.primary.main, 0.2),
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`,
            },
          }}
        >
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                  width: 48,
                  height: 48,
                  mr: 2,
                }}
              >
                <BusinessIcon />
              </Avatar>
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
              {brands.length}
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
              إجمالي العلامات التجارية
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
              0.1,
            )} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)`,
            border: '1px solid',
            borderColor: alpha(theme.palette.success.main, 0.2),
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: `0 8px 25px ${alpha(theme.palette.success.main, 0.15)}`,
            },
          }}
        >
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.success.main, 0.1),
                  color: 'success.main',
                  width: 48,
                  height: 48,
                  mr: 2,
                }}
              >
                <CheckCircleIcon />
              </Avatar>
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main', mb: 1 }}>
              {brands.filter((b) => b.status === 'Active').length}
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
              العلامات التجارية النشطة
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
              0.1,
            )} 0%, ${alpha(theme.palette.warning.main, 0.05)} 100%)`,
            border: '1px solid',
            borderColor: alpha(theme.palette.warning.main, 0.2),
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: `0 8px 25px ${alpha(theme.palette.warning.main, 0.15)}`,
            },
          }}
        >
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.warning.main, 0.1),
                  color: 'warning.main',
                  width: 48,
                  height: 48,
                  mr: 2,
                }}
              >
                <TrendingUpIcon />
              </Avatar>
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'warning.main', mb: 1 }}>
              {brands.reduce((sum, b) => sum + b.products, 0)}
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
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
              theme.palette.secondary.main,
              0.1,
            )} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
            border: '1px solid',
            borderColor: alpha(theme.palette.secondary.main, 0.2),
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: `0 8px 25px ${alpha(theme.palette.secondary.main, 0.15)}`,
            },
          }}
        >
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.secondary.main, 0.1),
                  color: 'secondary.main',
                  width: 48,
                  height: 48,
                  mr: 2,
                }}
              >
                <PublicIcon />
              </Avatar>
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'secondary.main', mb: 1 }}>
              {new Set(brands.map((b) => b.country)).size}
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
              عدد البلدان
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderFilters = () => (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Grid container spacing={2} alignItems="center">
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField
            fullWidth
            label="البحث في العلامات التجارية"
            size="small"
            placeholder="البحث في العلامات التجارية..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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
          <FormControl fullWidth size="small">
            <InputLabel>البلد</InputLabel>
            <Select
              value={countryFilter}
              label="البلد"
              onChange={(e) => setCountryFilter(e.target.value)}
            >
              <MenuItem value="all">جميع البلدان</MenuItem>
              {countries.map((country) => (
                <MenuItem key={country.ar} value={country.ar}>
                  {country.ar}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, md: 2 }}>
          <Button
            variant="outlined"
            size="small"
            fullWidth
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('all');
              setCountryFilter('all');
            }}
          >
            إعادة تعيين
          </Button>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            fullWidth
            onClick={() => setOpenDialog(true)}
          >
            إضافة علامة تجارية
          </Button>
        </Grid>
      </Grid>
    </Paper>
  );

  const renderTable = () => (
    <Paper>
      {loading ? (
        <Box sx={{ p: 2 }}>
          {[...Array(5)].map((_, index) => (
            <Skeleton key={index} height={60} sx={{ mb: 1 }} />
          ))}
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ m: 2 }}>
          {error}
        </Alert>
      ) : sortedData.length === 0 ? (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            لم يتم العثور على علامات تجارية
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            جرب تعديل معايير البحث أو أضف علامة تجارية جديدة.
          </Typography>
        </Box>
      ) : (
        <>
          {/* Toolbar */}
          {selectedItems.length > 0 && (
            <Toolbar sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                {selectedItems.length} عنصر محدد
              </Typography>
              <Button size="small" color="error" onClick={handleBulkDelete} disabled={loading}>
                حذف المحدد
              </Button>
            </Toolbar>
          )}

          {/* Table */}
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selectedItems.length === brands.length}
                    indeterminate={selectedItems.length > 0 && selectedItems.length < brands.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortBy === 'name'}
                    direction={sortBy === 'name' ? sortOrder : 'asc'}
                    onClick={() => handleSort('name')}
                  >
                    اسم العلامة التجارية
                  </TableSortLabel>
                </TableCell>

                <TableCell>المنتجات</TableCell>
                <TableCell>
                  <TableSortLabel
                    active={sortBy === 'status'}
                    direction={sortBy === 'status' ? sortOrder : 'asc'}
                    onClick={() => handleSort('status')}
                  >
                    الحالة
                  </TableSortLabel>
                </TableCell>

                <TableCell>
                  <TableSortLabel
                    active={sortBy === 'lastUpdated'}
                    direction={sortBy === 'lastUpdated' ? sortOrder : 'asc'}
                    onClick={() => handleSort('lastUpdated')}
                  >
                    آخر تحديث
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
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar src={item.logo} sx={{ width: 40, height: 40, mr: 2 }}>
                          <BusinessIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">{item.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {item.website}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{item.products}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={item.status} size="small" color={getStatusColor(item.status)} />
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {item.lastUpdated}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Tooltip title="عرض التفاصيل" arrow>
                          <IconButton
                            size="small"
                            onClick={(e) => handleView(item, e)}
                            aria-label="عرض تفاصيل العلامة التجارية"
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="تعديل العلامة التجارية" arrow>
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(item)}
                            aria-label="تعديل العلامة التجارية"
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف العلامة التجارية" arrow>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(item)}
                            aria-label="حذف العلامة التجارية"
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
            rowsPerPageOptions={[5, 10, 25]}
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
  );

  return (
    <Box
      sx={{ p: 3 }}
      role="main"
      aria-label="إدارة العلامات التجارية"
      aria-hidden="false"
      tabIndex={0}
    >
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom color="primary.main">
          إدارة العلامات التجارية
        </Typography>
        <Typography variant="body2" color="text.secondary">
          إدارة العلامات التجارية وتنظيم المنتجات بطريقة احترافية.
        </Typography>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          sx={{ mt: 1 }}
          aria-label="مسار التنقل"
        >
          <Link color="inherit" href="/main-store" sx={{ display: 'flex', alignItems: 'center' }}>
            <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            المتجر الرئيسي
          </Link>
          <Link color="inherit" href="/main-store/catalog">
            الكتالوج
          </Link>
          <Typography color="text.primary">العلامات التجارية</Typography>
        </Breadcrumbs>
      </Box>

      {/* Loading State */}
      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Stats Cards */}
      {renderStatsCards()}

      {/* Filters */}
      {renderFilters()}

      {/* Table */}
      {renderTable()}

      {/* Create/Edit Dialog */}
      <AddModal
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setSelectedBrand(null);
          setFormData({
            name: '',
            nameEn: '',
            logo: '',
            status: 'Active',
          });
        }}
        onSave={handleSave}
        loading={loading}
        titleAr={selectedBrand ? 'تعديل العلامة التجارية' : 'إضافة علامة تجارية جديدة'}
        titleEn={selectedBrand ? 'Edit Brand' : 'Add New Brand'}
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
                    setFormData((prev) => ({ ...prev, logo: '' }));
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
                onDrop={(e) => {
                  e.preventDefault();
                  const files = Array.from(e.dataTransfer.files);
                  if (files.length > 0 && files[0].type.startsWith('image/')) {
                    handleLogoUpload(files[0]);
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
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
              onChange={(e) => handleInputChange('name', e.target.value)}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Brand Name (English)"
              placeholder="Enter brand name in English"
              value={formData.nameEn}
              onChange={(e) => handleInputChange('nameEn', e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <FormControl fullWidth>
              <InputLabel>الحالة</InputLabel>
              <Select
                label="الحالة"
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
              >
                <MenuItem value="Active">نشط</MenuItem>
                <MenuItem value="Inactive">غير نشط</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </AddModal>

      {/* View Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={(_event, _reason) => {
          // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
          if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
          }
          // إزالة aria-hidden من root إذا كان موجوداً
          const root = document.getElementById('root');
          if (root && root.hasAttribute('aria-hidden')) {
            root.removeAttribute('aria-hidden');
          }
          setOpenViewDialog(false);
        }}
        maxWidth="md"
        fullWidth
        disableEnforceFocus={true}
        disableAutoFocus={true}
        disableRestoreFocus={true}
        disableScrollLock={false}
        disablePortal={false}
        aria-labelledby="brand-details-dialog-title"
        TransitionProps={{
          onEntered: () => {
            // إزالة aria-hidden من root عند فتح Dialog
            const root = document.getElementById('root');
            if (root && root.hasAttribute('aria-hidden')) {
              root.removeAttribute('aria-hidden');
            }
          },
          onExited: () => {
            // إزالة aria-hidden من root بعد إغلاق Dialog
            const root = document.getElementById('root');
            if (root && root.hasAttribute('aria-hidden')) {
              root.removeAttribute('aria-hidden');
            }
            // إعادة التركيز على body
            if (document.body) {
              document.body.focus();
            }
          },
        }}
        PaperProps={{
          sx: {
            borderRadius: 3,
            maxHeight: '90vh',
          },
        }}
      >
        <DialogTitle id="brand-details-dialog-title">تفاصيل العلامة التجارية</DialogTitle>
        <DialogContent>
          {selectedBrand && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar src={selectedBrand.logo} sx={{ width: 60, height: 60, mr: 2 }}>
                    <BusinessIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{selectedBrand.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedBrand.website}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {selectedBrand.description}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2">عدد المنتجات</Typography>
                <Typography variant="body2">{selectedBrand.products}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2">الحالة</Typography>
                <Chip
                  label={selectedBrand.status}
                  size="small"
                  color={getStatusColor(selectedBrand.status)}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewDialog(false)}>إغلاق</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={(_event, _reason) => {
          // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
          if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
          }
          // إزالة aria-hidden من root إذا كان موجوداً
          const root = document.getElementById('root');
          if (root && root.hasAttribute('aria-hidden')) {
            root.removeAttribute('aria-hidden');
          }
          setOpenDeleteDialog(false);
        }}
        disableEnforceFocus={true}
        disableAutoFocus={true}
        disableRestoreFocus={true}
        TransitionProps={{
          onEntered: () => {
            // إزالة aria-hidden من root عند فتح Dialog
            const root = document.getElementById('root');
            if (root && root.hasAttribute('aria-hidden')) {
              root.removeAttribute('aria-hidden');
            }
          },
          onExited: () => {
            // إزالة aria-hidden من root بعد إغلاق Dialog
            const root = document.getElementById('root');
            if (root && root.hasAttribute('aria-hidden')) {
              root.removeAttribute('aria-hidden');
            }
            // إعادة التركيز على body
            if (document.body) {
              document.body.focus();
            }
          },
        }}
      >
        <DialogTitle>حذف العلامة التجارية</DialogTitle>
        <DialogContent>
          {selectedBrand && (
            <Typography>
              هل أنت متأكد من حذف &quot;{selectedBrand.name}&quot;؟ لا يمكن التراجع عن هذا الإجراء.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>إلغاء</Button>
          <Button
            color="error"
            onClick={async () => {
              setLoading(true);
              try {
                const response = await brandsAPI.delete(selectedBrand.id);
                if (response.success) {
                  window.dispatchEvent(new CustomEvent('brandsUpdated'));
                  setOpenDeleteDialog(false);
                  setSelectedBrand(null);
                  notify(
                    'حذف العلامة التجارية',
                    `تم حذف العلامة التجارية "${selectedBrand?.name}"`,
                  );
                  await loadBrands();
                } else {
                  setSnackbar({
                    open: true,
                    message: response.message || 'حدث خطأ أثناء حذف العلامة التجارية',
                    severity: 'error',
                  });
                }
              } catch (error) {
                setSnackbar({
                  open: true,
                  message: error.message || 'حدث خطأ أثناء حذف العلامة التجارية',
                  severity: 'error',
                });
              } finally {
                setLoading(false);
              }
            }}
          >
            حذف
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        autoHideDuration={2500}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BrandsManager;
