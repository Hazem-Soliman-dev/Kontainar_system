import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Breadcrumbs,
  Link,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Tooltip,
  Snackbar,
  Alert,
  Switch,
  FormControlLabel,
  Stack,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  IconButton,
  Checkbox,
  Skeleton,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  ExpandMore as ExpandMoreIcon,
  Refresh as RefreshIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  TrendingUp as TrendingUpIcon,
  AttachMoney as AttachMoneyIcon,
  Inventory as InventoryIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  LocalShipping as LocalShippingIcon,
  TrendingFlat as TrendingFlatIcon,
  AddCircle as AddCircleIcon,
  RemoveCircle as RemoveCircleIcon,
} from '@mui/icons-material';
import adjustmentsAPI from '../../../../api/system/adjustments';
import warehousesAPI from '../../../../api/system/warehouses';

const Adjustments = () => {
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedAdjustment, setSelectedAdjustment] = useState(null);
  const [adjustmentData, setAdjustmentData] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [formData, setFormData] = useState({
    warehouseId: '',
    type: 'increase',
    status: 'pending',
    priority: 'medium',
    description: '',
    items: [],
  });

  // Fetch warehouses and adjustments on mount
  useEffect(() => {
    fetchWarehouses();
    fetchAdjustments();
  }, []);

  const fetchWarehouses = async () => {
    try {
      const response = await warehousesAPI.getActive();
      setWarehouses(response.data || response || []);
    } catch (err) {
      console.error('Error fetching warehouses:', err);
    }
  };

  const fetchAdjustments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (typeFilter !== 'all') params.type = typeFilter;
      
      const response = await adjustmentsAPI.getAll(params);
      setAdjustmentData(response.data || response || []);
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.message || 'حدث خطأ في تحميل التعديلات',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  // Refetch when filters change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchAdjustments();
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, statusFilter, typeFilter]);

  // بيانات وهمية شاملة للتعديلات (removed - now using API)
  const mockAdjustmentData = [
    {
      id: 1,
      adjustmentNumber: 'ADJ-001',
      title: 'تعديل زيادة الإلكترونيات',
      status: 'مكتمل',
      priority: 'عالي',
      type: 'زيادة',
      warehouse: 'المستودع الرئيسي',
      items: 15,
      totalValue: 25000.0,
      createdBy: 'أحمد محمد',
      createdAt: '2024-01-15',
      completedAt: '2024-01-16',
      description: 'تعديل زيادة للمنتجات الإلكترونية',
      notes: 'تم التعديل بنجاح',
      itemsList: [
        { name: 'سماعات لاسلكية', qty: 50, value: 2500.0 },
        { name: 'ساعات ذكية', qty: 30, value: 7500.0 },
        { name: 'لوحات مفاتيح', qty: 100, value: 5000.0 },
      ],
    },
    {
      id: 2,
      adjustmentNumber: 'ADJ-002',
      title: 'تعديل نقص الأجهزة المنزلية',
      status: 'قيد التقدم',
      priority: 'متوسط',
      type: 'نقص',
      warehouse: 'مستودع الأجهزة',
      items: 8,
      totalValue: -15000.0,
      createdBy: 'فاطمة علي',
      createdAt: '2024-01-14',
      completedAt: null,
      description: 'تعديل نقص للأجهزة المنزلية',
      notes: 'التعديل قيد التنفيذ',
      itemsList: [
        { name: 'ماكينات قهوة', qty: -20, value: -8000.0 },
        { name: 'خلاطات', qty: -30, value: -7000.0 },
      ],
    },
    {
      id: 3,
      adjustmentNumber: 'ADJ-003',
      title: 'تعديل إعادة تقييم الملابس',
      status: 'في الانتظار',
      priority: 'منخفض',
      type: 'إعادة تقييم',
      warehouse: 'مستودع الملابس',
      items: 25,
      totalValue: 8000.0,
      createdBy: 'محمد عبدالله',
      createdAt: '2024-01-13',
      completedAt: null,
      description: 'إعادة تقييم ملابس موسمية',
      notes: 'في انتظار الموافقة',
      itemsList: [
        { name: 'قمصان رجالية', qty: 100, value: 3000.0 },
        { name: 'فساتين نسائية', qty: 80, value: 5000.0 },
      ],
    },
    {
      id: 4,
      adjustmentNumber: 'ADJ-004',
      title: 'تعديل إلغاء الكتب',
      status: 'ملغي',
      priority: 'متوسط',
      type: 'إلغاء',
      warehouse: 'مستودع الكتب',
      items: 5,
      totalValue: 0.0,
      createdBy: 'نورا السعيد',
      createdAt: '2024-01-12',
      completedAt: null,
      description: 'إلغاء تعديل كتب تعليمية',
      notes: 'تم إلغاء التعديل',
      itemsList: [{ name: 'كتب تعليمية', qty: 0, value: 0.0 }],
    },
    {
      id: 5,
      adjustmentNumber: 'ADJ-005',
      title: 'تعديل نقل الألعاب',
      status: 'مكتمل',
      priority: 'عالي',
      type: 'نقل',
      warehouse: 'مستودع الألعاب',
      items: 12,
      totalValue: 12000.0,
      createdBy: 'خالد أحمد',
      createdAt: '2024-01-11',
      completedAt: '2024-01-12',
      description: 'نقل ألعاب أطفال',
      notes: 'تم النقل بنجاح',
      itemsList: [
        { name: 'ألعاب تعليمية', qty: 40, value: 6000.0 },
        { name: 'دمى', qty: 60, value: 6000.0 },
      ],
    },
  ];

  const statuses = ['pending', 'in-progress', 'completed', 'cancelled'];
  const statusLabels = {
    pending: 'في الانتظار',
    'in-progress': 'قيد التقدم',
    completed: 'مكتمل',
    cancelled: 'ملغي',
  };
  const priorities = ['high', 'medium', 'low'];
  const priorityLabels = { high: 'عالي', medium: 'متوسط', low: 'منخفض' };
  const types = ['increase', 'decrease', 'revaluation', 'transfer', 'cancellation'];
  const typeLabels = {
    increase: 'زيادة',
    decrease: 'نقص',
    revaluation: 'إعادة تقييم',
    transfer: 'نقل',
    cancellation: 'إلغاء',
  };

  const [sections, setSections] = useState([
    {
      id: 1,
      title: 'عملية التعديلات',
      content: 'إدارة تعديلات المخزون مع التتبع التفصيلي والتحليلات المتقدمة.',
      isExpanded: true,
    },
    {
      id: 2,
      title: 'قواعد التعديلات',
      content: 'تكوين قواعد وسياسات التعديلات مع التنبيهات التلقائية والموافقات.',
      isExpanded: false,
    },
    {
      id: 3,
      title: 'تتبع التعديلات',
      content: 'تتبع تقدم وحالة التعديلات مع التقارير التفصيلية والتحليلات.',
      isExpanded: false,
    },
    {
      id: 4,
      title: 'تحليلات التعديلات',
      content: 'عرض أداء وتحليلات التعديلات مع الرسوم البيانية والتقارير.',
      isExpanded: false,
    },
  ]);

  const handleSave = async () => {
    setLoading(true);
    try {
      if (selectedAdjustment) {
        await adjustmentsAPI.update(selectedAdjustment.id, formData);
        setSnackbar({
          open: true,
          message: 'تم تحديث التعديل بنجاح',
          severity: 'success',
        });
      } else {
        await adjustmentsAPI.create(formData);
        setSnackbar({
          open: true,
          message: 'تم إضافة التعديل بنجاح',
          severity: 'success',
        });
      }
      setOpenDialog(false);
      setSelectedAdjustment(null);
      setFormData({
        warehouseId: '',
        type: 'increase',
        status: 'pending',
        priority: 'medium',
        description: '',
        items: [],
      });
      fetchAdjustments();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.message || 'حدث خطأ في حفظ التعديل',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddSection = () => {
    const newSection = {
      id: sections.length + 1,
      title: 'قسم جديد',
      content: '',
      isExpanded: false,
    };
    setSections([...sections, newSection]);
  };

  const handleDeleteSection = (id) => {
    setSections(sections.filter((section) => section.id !== id));
  };

  const handleSectionChange = (id, field, value) => {
    setSections(
      sections.map((section) => (section.id === id ? { ...section, [field]: value } : section)),
    );
  };

  const handleToggleExpanded = (id) => {
    setSections(
      sections.map((section) =>
        section.id === id ? { ...section, isExpanded: !section.isExpanded } : section,
      ),
    );
  };

  const handleRefresh = () => {
    fetchAdjustments();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedItems(filteredData.map((item) => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  };

  const handleBulkAction = (action) => {
    setSnackbar({
      open: true,
      message: `تم ${action} لـ ${selectedItems.length} تعديل`,
      severity: 'success',
    });
    setSelectedItems([]);
  };

  const handleView = (adjustment) => {
    setSelectedAdjustment(adjustment);
    setOpenViewDialog(true);
  };

  const handleEdit = (adjustment) => {
    setSelectedAdjustment(adjustment);
    setFormData({
      warehouseId: adjustment.warehouseId || '',
      type: adjustment.type || 'increase',
      status: adjustment.status || 'pending',
      priority: adjustment.priority || 'medium',
      description: adjustment.description || '',
      items: adjustment.items || [],
    });
    setOpenDialog(true);
  };

  const handleDelete = (adjustment) => {
    setSelectedAdjustment(adjustment);
    setOpenDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      await adjustmentsAPI.delete(selectedAdjustment.id);
      setSnackbar({ open: true, message: 'تم حذف التعديل بنجاح', severity: 'success' });
      setOpenDeleteDialog(false);
      setSelectedAdjustment(null);
      fetchAdjustments();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.message || 'حدث خطأ في حذف التعديل',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in-progress':
        return 'warning';
      case 'pending':
        return 'info';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'increase':
        return 'success';
      case 'decrease':
        return 'error';
      case 'revaluation':
        return 'info';
      case 'transfer':
        return 'warning';
      case 'cancellation':
        return 'default';
      default:
        return 'default';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'increase':
        return <AddCircleIcon />;
      case 'decrease':
        return <RemoveCircleIcon />;
      case 'revaluation':
        return <TrendingFlatIcon />;
      case 'transfer':
        return <LocalShippingIcon />;
      case 'cancellation':
        return <DeleteIcon />;
      default:
        return <InventoryIcon />;
    }
  };

  const filteredData = adjustmentData.filter((item) => {
    const matchesSearch =
      item.adjustmentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.warehouse.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.createdBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || item.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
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

  return (
    <Box sx={{ p: 3 }} role="main" aria-label="إدارة التعديلات" aria-hidden="false" tabIndex={0}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}
        >
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
              إدارة التعديلات
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, color: 'text.secondary' }}>
              أتمتة عمليات تعديل المخزون مع التتبع التفصيلي والتحليلات المتقدمة
            </Typography>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              sx={{ mt: 1 }}
              aria-label="مسار التنقل"
            >
              <Link
                color="inherit"
                href="/system"
                sx={{ display: 'flex', alignItems: 'center' }}
                aria-label="الذهاب إلى لوحة التحكم"
              >
                <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                لوحة التحكم
              </Link>
              <Link color="inherit" href="/system/operations" aria-label="الذهاب إلى العمليات">
                العمليات
              </Link>
              <Typography color="text.primary">التعديلات</Typography>
            </Breadcrumbs>
          </Box>

          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={loading}
              aria-label="تحديث البيانات"
              aria-hidden="false"
              tabIndex={0}
            >
              {loading ? 'جاري التحديث...' : 'تحديث'}
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setSelectedAdjustment(null);
                setFormData({
                  warehouseId: '',
                  type: 'increase',
                  status: 'pending',
                  priority: 'medium',
                  description: '',
                  items: [],
                });
                setOpenDialog(true);
              }}
              aria-label="إضافة تعديل جديد"
              aria-hidden="false"
              tabIndex={0}
            >
              إضافة تعديل
            </Button>
          </Stack>
        </Box>

        {/* Enhanced Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
                <Box
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}
                >
                  <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48, mr: 2 }}>
                    <InventoryIcon />
                  </Avatar>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                  {adjustmentData.length}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  إجمالي التعديلات
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                p: 3,
                textAlign: 'center',
                background:
                  'linear-gradient(135deg, rgba(46, 125, 50, 0.1) 0%, rgba(46, 125, 50, 0.05) 100%)',
                border: '1px solid rgba(46, 125, 50, 0.2)',
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 25px rgba(46, 125, 50, 0.15)',
                },
              }}
            >
              <CardContent sx={{ p: 0 }}>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}
                >
                  <Avatar sx={{ bgcolor: 'success.main', width: 48, height: 48, mr: 2 }}>
                    <CheckCircleIcon />
                  </Avatar>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main', mb: 1 }}>
                  {adjustmentData.filter((item) => item.status === 'completed').length}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  مكتمل
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
                <Box
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}
                >
                  <Avatar sx={{ bgcolor: 'warning.main', width: 48, height: 48, mr: 2 }}>
                    <ScheduleIcon />
                  </Avatar>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'warning.main', mb: 1 }}>
                  {adjustmentData.filter((item) => item.status === 'in-progress').length}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  قيد التقدم
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card
              sx={{
                p: 3,
                textAlign: 'center',
                background:
                  'linear-gradient(135deg, rgba(156, 39, 176, 0.1) 0%, rgba(156, 39, 176, 0.05) 100%)',
                border: '1px solid rgba(156, 39, 176, 0.2)',
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 25px rgba(156, 39, 176, 0.15)',
                },
              }}
            >
              <CardContent sx={{ p: 0 }}>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}
                >
                  <Avatar sx={{ bgcolor: 'secondary.main', width: 48, height: 48, mr: 2 }}>
                    <WarningIcon />
                  </Avatar>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'secondary.main', mb: 1 }}>
                  {adjustmentData.filter((item) => item.status === 'pending').length}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  في الانتظار
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }} aria-hidden="false">
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              label="البحث في التعديلات"
              size="small"
              placeholder="البحث في التعديلات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
              aria-label="البحث في التعديلات"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>الحالة</InputLabel>
              <Select
                value={statusFilter}
                label="الحالة"
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="فلتر الحالة"
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="pending">في الانتظار</MenuItem>
                <MenuItem value="in-progress">قيد التقدم</MenuItem>
                <MenuItem value="completed">مكتمل</MenuItem>
                <MenuItem value="cancelled">ملغي</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>النوع</InputLabel>
              <Select
                value={typeFilter}
                label="النوع"
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="فلتر النوع"
              >
                <MenuItem value="all">جميع الأنواع</MenuItem>
                {types.map((type) => (
                  <MenuItem key={type} value={type}>
                    {typeLabels[type]}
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
                setTypeFilter('all');
              }}
              aria-label="إعادة تعيين الفلاتر"
              aria-hidden="false"
              tabIndex={0}
            >
              إعادة تعيين الفلاتر
            </Button>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSave}
                disabled={loading}
                size="small"
                aria-label="حفظ التعديلات"
                aria-hidden="false"
                tabIndex={0}
              >
                حفظ التعديلات
              </Button>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
                size="small"
                aria-label="إضافة تعديل"
                aria-hidden="false"
                tabIndex={0}
              >
                إضافة تعديل
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Content */}
      <Grid container spacing={3}>
        {/* Adjustment Settings */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                إعدادات التعديلات
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>حالة التعديل</InputLabel>
                    <Select
                      value={formData.adjustmentStatus}
                      label="حالة التعديل"
                      onChange={(e) =>
                        setFormData({ ...formData, adjustmentStatus: e.target.value })
                      }
                      aria-label="حالة التعديل"
                    >
                      <MenuItem value="في الانتظار">في الانتظار</MenuItem>
                      <MenuItem value="قيد التقدم">قيد التقدم</MenuItem>
                      <MenuItem value="مكتمل">مكتمل</MenuItem>
                      <MenuItem value="ملغي">ملغي</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="تاريخ التعديل"
                    type="date"
                    value={formData.adjustmentDate}
                    onChange={(e) => setFormData({ ...formData, adjustmentDate: e.target.value })}
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    aria-label="تاريخ التعديل"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      />
                    }
                    label="التعديل نشط"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>نوع التعديل</InputLabel>
                    <Select
                      value={formData.adjustmentType}
                      label="نوع التعديل"
                      onChange={(e) => setFormData({ ...formData, adjustmentType: e.target.value })}
                      aria-label="نوع التعديل"
                    >
                      {types.map((type) => (
                        <MenuItem key={type} value={type}>
                          {type}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>المستودع</InputLabel>
                    <Select
                      value={formData.warehouse}
                      label="المستودع"
                      onChange={(e) => setFormData({ ...formData, warehouse: e.target.value })}
                      aria-label="المستودع"
                    >
                      {warehouses.map((warehouse) => (
                        <MenuItem key={warehouse} value={warehouse}>
                          {warehouse}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>الأولوية</InputLabel>
                    <Select
                      value={formData.priority}
                      label="الأولوية"
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      aria-label="الأولوية"
                    >
                      {priorities.map((priority) => (
                        <MenuItem key={priority} value={priority}>
                          {priority}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="قيمة التعديل"
                    type="number"
                    value={formData.adjustmentValue}
                    onChange={(e) =>
                      setFormData({ ...formData, adjustmentValue: parseFloat(e.target.value) || 0 })
                    }
                    size="small"
                    placeholder="أدخل قيمة التعديل"
                    aria-label="قيمة التعديل"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="الوصف"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    size="small"
                    multiline
                    rows={3}
                    placeholder="وصف التعديل..."
                    aria-label="الوصف"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Adjustment Table */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ width: '100%', overflow: 'auto' }}>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 2,
                }}
              >
                <Typography variant="h6">قائمة التعديلات</Typography>
                <Chip label={`${filteredData.length} تعديل`} color="primary" size="small" />
              </Box>
              <Divider sx={{ mb: 2 }} />

              {loading ? (
                <Box sx={{ p: 2 }}>
                  {[...Array(3)].map((_, index) => (
                    <Skeleton key={index} height={60} sx={{ mb: 1 }} />
                  ))}
                </Box>
              ) : (
                <>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedItems.length === filteredData.length}
                            onChange={handleSelectAll}
                          />
                        </TableCell>
                        <TableCell>رقم التعديل</TableCell>
                        <TableCell>العنوان</TableCell>
                        <TableCell>النوع</TableCell>
                        <TableCell>المستودع</TableCell>
                        <TableCell>الحالة</TableCell>
                        <TableCell>القيمة</TableCell>
                        <TableCell>الإجراءات</TableCell>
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
                              <Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                  {item.adjustmentNumber}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {item.items} عنصر
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ maxWidth: 200 }}>
                                {item.title}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={typeLabels[item.type] || item.type}
                                size="small"
                                color={getTypeColor(item.type)}
                                icon={getTypeIcon(item.type)}
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {warehouses.find((w) => w.id === item.warehouseId)?.name || item.warehouse || 'غير محدد'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={statusLabels[item.status] || item.status}
                                size="small"
                                color={getStatusColor(item.status)}
                              />
                            </TableCell>
                            <TableCell>
                              <Typography
                                variant="body2"
                                color={item.totalValue >= 0 ? 'success.main' : 'error.main'}
                                sx={{ fontWeight: 600 }}
                              >
                                ${item.totalValue.toLocaleString()}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={1}>
                                <Tooltip title="عرض">
                                  <IconButton size="small" onClick={() => handleView(item)}>
                                    <ViewIcon />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="تعديل">
                                  <IconButton size="small" onClick={() => handleEdit(item)}>
                                    <EditIcon />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="حذف">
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
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={filteredData.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedAdjustment ? 'تعديل التعديل' : 'إضافة تعديل جديد'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>النوع</InputLabel>
                <Select
                  label="النوع"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  {types.map((type) => (
                    <MenuItem key={type} value={type}>
                      {typeLabels[type]}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>المستودع</InputLabel>
                <Select
                  label="المستودع"
                  value={formData.warehouseId}
                  onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
                >
                  {warehouses.map((warehouse) => (
                    <MenuItem key={warehouse.id} value={warehouse.id}>
                      {warehouse.name || warehouse.code}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>الحالة</InputLabel>
                <Select
                  label="الحالة"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  {statuses.map((status) => (
                    <MenuItem key={status} value={status}>
                      {statusLabels[status]}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>الأولوية</InputLabel>
                <Select
                  label="الأولوية"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  {priorities.map((priority) => (
                    <MenuItem key={priority} value={priority}>
                      {priorityLabels[priority]}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="الوصف"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="أدخل وصف التعديل"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>إلغاء</Button>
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

      {/* View Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>تفاصيل التعديل</DialogTitle>
        <DialogContent>
          {selectedAdjustment && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  {selectedAdjustment.title}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  رقم التعديل: {selectedAdjustment.adjustmentNumber}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  النوع: {selectedAdjustment.type}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  المستودع: {selectedAdjustment.warehouse}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  الحالة: {selectedAdjustment.status}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  الأولوية: {selectedAdjustment.priority}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  العناصر: {selectedAdjustment.items}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  القيمة: ${selectedAdjustment.totalValue.toLocaleString()}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  أنشأه: {selectedAdjustment.createdBy}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  تاريخ الإنشاء: {selectedAdjustment.createdAt}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  تاريخ الإكمال: {selectedAdjustment.completedAt || 'لم يكتمل بعد'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant="body2" color="text.secondary">
                  الوصف: {selectedAdjustment.description}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant="body2" color="text.secondary">
                  الملاحظات: {selectedAdjustment.notes}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewDialog(false)}>إغلاق</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Typography>
            هل أنت متأكد من حذف التعديل "{selectedAdjustment?.title}"؟ هذا الإجراء لا يمكن التراجع
            عنه.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>إلغاء</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            حذف
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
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

export default Adjustments;
