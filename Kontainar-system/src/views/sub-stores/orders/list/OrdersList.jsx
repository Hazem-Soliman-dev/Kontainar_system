import React, { useState, useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Avatar,
  Stack,
  LinearProgress,
  Checkbox,
  TableSortLabel,
  Toolbar,
  Divider,
  CircularProgress,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Save as SaveIcon,
  EditOutlined as EditIcon,
  DeleteOutline as DeleteIcon,
  Add as AddIcon,
  VisibilityOutlined as ViewIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as AttachMoneyIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/shared/breadcrumb/Breadcrumb';
import * as subStoreApi from '../../../../services/subStoreApi';

const BCrumb = [
  {
    to: '/sub-stores',
    title: 'الرئيسية',
  },
  {
    title: 'قائمة الطلبات',
  },
];

const OrdersList = () => {
  const { storeId } = useParams();
  const theme = useTheme();
  
  // Update breadcrumb with storeId
  const BCrumbWithStoreId = [
    {
      to: `/sub-stores/${storeId}/dashboard`,
      title: 'الرئيسية',
    },
    {
      title: 'قائمة الطلبات',
    },
  ];

  // Orders state - fetched from API
  const [ordersData, setOrdersData] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedItems, setSelectedItems] = useState([]);
  const [sortBy, setSortBy] = useState('orderNo');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewDrawer, setViewDrawer] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch orders from API
  useEffect(() => {
    fetchOrders();
  }, [storeId]);

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      setOrdersError(null);
      const response = await subStoreApi.getOrders(storeId);
      if (response.success || response.data) {
        const orderData = response.data || response;
        // Transform API data to match component's expected format
        const orders = (Array.isArray(orderData) ? orderData : orderData.data || []).map(order => ({
          id: order.id,
          orderNo: order.order_number || `ORD-${order.id}`,
          customer: {
            name: order.customer?.name || order.customer_name || 'عميل',
            email: order.customer?.email || order.customer_email || '',
            phone: order.customer?.phone || order.customer_phone || '',
            address: order.shipping_address || '',
            loyaltyPoints: order.customer?.loyalty_points || 0,
            membershipLevel: order.customer?.membership_level || 'bronze',
          },
          totalAmount: parseFloat(order.total_amount || order.total || 0),
          status: order.status || 'pending',
          paymentStatus: order.payment_status || 'pending',
          orderDate: order.created_at?.split('T')[0] || order.order_date,
          deliveryDate: order.delivery_date || '',
          items: order.items || [],
          shippingAddress: order.shipping_address || '',
          billingAddress: order.billing_address || '',
          notes: order.notes || '',
          lastModified: order.updated_at?.split('T')[0] || '',
          priority: order.priority || 'normal',
          source: order.source || 'موقع إلكتروني',
          trackingNumber: order.tracking_number || null,
          carrier: order.carrier || null,
          originalOrder: order,
        }));
        setOrdersData(orders);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setOrdersError(err.message);
      setOrdersData([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  // ordersData is now a state variable populated by fetchOrders() from the API

  // Stats data
  const orderStats = [
    {
      title: 'إجمالي الطلبات',
      value: ordersData.length.toString(),
      color: 'primary',
      icon: ShoppingCartIcon,
      change: '+12%',
    },
    {
      title: 'طلبات معلقة',
      value: ordersData.filter((o) => o.status === 'معلقة').length.toString(),
      color: 'warning',
      icon: ScheduleIcon,
      change: '1 معلقة',
    },
    {
      title: 'طلبات مدفوعة',
      value: ordersData.filter((o) => o.paymentStatus === 'paid').length.toString(),
      color: 'success',
      icon: CheckCircleIcon,
      change: '85%',
    },
    {
      title: 'إجمالي المبيعات',
      value: 'ريال ' + ordersData.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2),
      color: 'info',
      icon: AttachMoneyIcon,
      change: '+8.5%',
    },
  ];

  const handleSave = async () => {
    setLoading(true);
    try {
      // Prepare order data for API
      const orderData = {
        customer_name: selectedOrder?.customer?.name || '',
        customer_email: selectedOrder?.customer?.email || '',
        customer_phone: selectedOrder?.customer?.phone || '',
        total_amount: selectedOrder?.totalAmount || 0,
        status: selectedOrder?.status || 'pending',
        payment_status: selectedOrder?.paymentStatus || 'pending',
        shipping_address: selectedOrder?.shippingAddress || '',
        notes: selectedOrder?.notes || '',
      };

      if (selectedOrder?.id) {
        // Update existing order
        await subStoreApi.updateOrder(storeId, selectedOrder.id, orderData);
      } else {
        // Create new order
        await subStoreApi.createOrder(storeId, orderData);
      }

      await fetchOrders();
      setSnackbar({
        open: true,
        message: 'تم حفظ الطلب بنجاح',
        severity: 'success',
      });
      setOpenDialog(false);
    } catch (error) {
      console.error('Error saving order:', error);
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حفظ الطلب',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchOrders();
      setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'فشل تحديث البيانات', severity: 'error' });
    } finally {
      setIsRefreshing(false);
    }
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

  const handleView = (order) => {
    setSelectedOrder(order);
    setViewDrawer(true);
  };

  const handleEdit = (order) => {
    setSelectedOrder(order);
    setOpenDialog(true);
  };

  const handleDelete = (order) => {
    setSnackbar({
      open: true,
      message: `تم حذف الطلب ${order.orderNo} بنجاح`,
      severity: 'success',
    });
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const filteredData = useMemo(() => {
    return ordersData.filter((item) => {
      const customerName = typeof item.customer === 'object' ? item.customer?.name || '' : item.customer || '';
      const customerEmail = typeof item.customer === 'object' ? item.customer?.email || '' : item.customerEmail || '';
      const matchesSearch =
        item.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customerEmail.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesPaymentStatus =
        paymentStatusFilter === 'all' || item.paymentStatus === paymentStatusFilter;
      return matchesSearch && matchesStatus && matchesPaymentStatus;
    });
  }, [ordersData, searchTerm, statusFilter, paymentStatusFilter]);

  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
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
  }, [filteredData, sortBy, sortOrder]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'بانتظار التحويل البنكي':
        return 'warning';
      case 'تأكيد بوابة الدفع':
        return 'info';
      case 'جاري التجهيز':
        return 'warning';
      case 'تم التجهيز':
        return 'info';
      case 'معلقة':
        return 'error';
      case 'طلبات ملغية':
        return 'error';
      case 'طلبات استعادة':
        return 'secondary';
      case 'طلبات استبدال':
        return 'secondary';
      case 'جاري الشحن':
        return 'primary';
      case 'بانتظار تسليم الشحن':
        return 'info';
      case 'تم الشحن':
        return 'success';
      case 'تم التسليم':
        return 'success';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    return status; // الحالات بالفعل بالعربية
  };

  const getPaymentStatusColor = (paymentStatus) => {
    switch (paymentStatus) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPaymentStatusLabel = (paymentStatus) => {
    switch (paymentStatus) {
      case 'paid':
        return 'مدفوع';
      case 'pending':
        return 'معلق';
      case 'failed':
        return 'فشل';
      default:
        return paymentStatus;
    }
  };

  const formatCurrency = (amount) => {
    return `ريال ${amount.toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-SA');
  };

  return (
    <PageContainer title="قائمة الطلبات" description="إدارة شاملة لجميع طلبات المتجر مع إمكانيات متقدمة للمعالجة والتتبع">
      <Breadcrumb title="قائمة الطلبات" items={BCrumbWithStoreId} />
      
      {/* Loading State */}
      {ordersLoading && (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      )}

      {/* Error State */}
      {ordersError && !ordersLoading && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {ordersError}
        </Alert>
      )}

      {/* Main Content - only show when not loading */}
      {!ordersLoading && (
      <>
      {/* Enhanced Header with Stats */}
      <Box sx={{ mb: 4 }}>

        {/* Enhanced Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {orderStats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                <Card
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(
                      theme.palette[stat.color].main,
                      0.08,
                    )} 0%, ${alpha(theme.palette[stat.color].main, 0.04)} 100%)`,
                    border: `1px solid ${alpha(theme.palette[stat.color].main, 0.2)}`,
                    transition: 'all .3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 8,
                    },
                  }}
                >
                  <CardContent>
                    <Box
                      display="flex"
                      alignItems="center"
                      width="180px"
                      height="90px"
                      margin="auto"
                      flexDirection="column"
                      justifyContent="center"
                    >
                      <Box
                        display="flex"
                        alignItems="center"
                        width="60px"
                        height="60px"
                        margin="auto"
                        flexDirection="column"
                        justifyContent="center"
                        mb={2}
                      >
                        <Avatar
                          sx={{
                            bgcolor: alpha(theme.palette[stat.color].main, 0.1),
                            color: theme.palette[stat.color].main,
                            width: 60,
                            height: 60,
                            justifyContent: 'center',
                          }}
                        >
                          <IconComponent />
                        </Avatar>
                      </Box>
                      <Box>
                        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                          {stat.value}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {stat.title}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      {/* Filters & Search */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
          البحث والتصفية
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="البحث في الطلبات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>حالة الطلب</InputLabel>
              <Select
                value={statusFilter}
                label="حالة الطلب"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">جميع الحالات</MenuItem>
                <MenuItem value="بانتظار التحويل البنكي">بانتظار التحويل البنكي</MenuItem>
                <MenuItem value="تأكيد بوابة الدفع">تأكيد بوابة الدفع</MenuItem>
                <MenuItem value="جاري التجهيز">جاري التجهيز</MenuItem>
                <MenuItem value="تم التجهيز">تم التجهيز</MenuItem>
                <MenuItem value="معلقة">معلقة</MenuItem>
                <MenuItem value="طلبات ملغية">طلبات ملغية</MenuItem>
                <MenuItem value="طلبات استعادة">طلبات استعادة</MenuItem>
                <MenuItem value="طلبات استبدال">طلبات استبدال</MenuItem>
                <MenuItem value="جاري الشحن">جاري الشحن</MenuItem>
                <MenuItem value="بانتظار تسليم الشحن">بانتظار تسليم الشحن</MenuItem>
                <MenuItem value="تم الشحن">تم الشحن</MenuItem>
                <MenuItem value="تم التسليم">تم التسليم</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>حالة الدفع</InputLabel>
              <Select
                value={paymentStatusFilter}
                label="حالة الدفع"
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
              >
                <MenuItem value="all">جميع حالات الدفع</MenuItem>
                <MenuItem value="paid">مدفوع</MenuItem>
                <MenuItem value="pending">معلق</MenuItem>
                <MenuItem value="failed">فشل</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button
              variant="outlined"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setPaymentStatusFilter('all');
              }}
              fullWidth
            >
              مسح الفلاتر
            </Button>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
              {filteredData.length} نتيجة
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Content */}
      <Paper>
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1 }}>
            قائمة الطلبات
          </Typography>
          {selectedItems.length > 0 && (
            <Box sx={{ mr: 2 }}>
              <Button
                size="small"
                onClick={() =>
                  setSnackbar({
                    open: true,
                    message: 'تم معالجة الطلبات المحددة',
                    severity: 'success',
                  })
                }
                sx={{ mr: 1 }}
              >
                معالجة ({selectedItems.length})
              </Button>
              <Button
                size="small"
                color="error"
                onClick={() =>
                  setSnackbar({
                    open: true,
                    message: 'تم حذف الطلبات المحددة',
                    severity: 'success',
                  })
                }
              >
                حذف ({selectedItems.length})
              </Button>
            </Box>
          )}

          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              {isRefreshing ? 'جاري التحديث...' : 'تحديث'}
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)}>
              إضافة طلب
            </Button>
          </Stack>
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 2 }}>
            <LinearProgress />
          </Box>
        ) : sortedData.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="info">لا توجد طلبات. أضف طلبك الأول.</Alert>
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
                      active={sortBy === 'orderNo'}
                      direction={sortBy === 'orderNo' ? sortOrder : 'asc'}
                      onClick={() => handleSort('orderNo')}
                    >
                      رقم الطلب
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'customer'}
                      direction={sortBy === 'customer' ? sortOrder : 'asc'}
                      onClick={() => handleSort('customer')}
                    >
                      العميل
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'totalAmount'}
                      direction={sortBy === 'totalAmount' ? sortOrder : 'asc'}
                      onClick={() => handleSort('totalAmount')}
                    >
                      المبلغ الإجمالي
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>حالة الطلب</TableCell>
                  <TableCell>حالة الدفع</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'orderDate'}
                      direction={sortBy === 'orderDate' ? sortOrder : 'asc'}
                      onClick={() => handleSort('orderDate')}
                    >
                      تاريخ الطلب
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
                        <Typography variant="subtitle2" fontFamily="monospace">
                          {item.orderNo}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                            <PersonIcon />
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {item.customer.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.customer.email}
                            </Typography>
                            <Chip
                              label={item.customer.membershipLevel}
                              size="small"
                              color="primary"
                              variant="outlined"
                              sx={{ mt: 0.5, fontSize: '0.7rem' }}
                            />
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {formatCurrency(item.totalAmount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(item.status)}
                          size="small"
                          color={getStatusColor(item.status)}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getPaymentStatusLabel(item.paymentStatus)}
                          size="small"
                          color={getPaymentStatusColor(item.paymentStatus)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(item.orderDate)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Tooltip title="عرض التفاصيل" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleView(item)}
                              aria-label="عرض تفاصيل الطلب"
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="تعديل الطلب" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(item)}
                              aria-label="تعديل الطلب"
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف الطلب" arrow>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(item)}
                              aria-label="حذف الطلب"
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
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedOrder ? 'تعديل الطلب' : 'إضافة طلب جديد'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="رقم الطلب"
                placeholder="أدخل رقم الطلب"
                defaultValue={selectedOrder?.orderNo || ''}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="اسم العميل"
                placeholder="أدخل اسم العميل"
                defaultValue={selectedOrder?.customer?.name || ''}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="البريد الإلكتروني"
                placeholder="أدخل البريد الإلكتروني"
                defaultValue={selectedOrder?.customer?.email || ''}
                type="email"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="رقم الهاتف"
                placeholder="أدخل رقم الهاتف"
                defaultValue={selectedOrder?.customer?.phone || ''}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="المبلغ الإجمالي"
                placeholder="0.00"
                defaultValue={selectedOrder?.totalAmount || ''}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>حالة الطلب</InputLabel>
                <Select label="حالة الطلب" defaultValue={selectedOrder?.status || 'pending'}>
                  <MenuItem value="pending">معلق</MenuItem>
                  <MenuItem value="processing">قيد المعالجة</MenuItem>
                  <MenuItem value="shipped">تم الشحن</MenuItem>
                  <MenuItem value="delivered">تم التسليم</MenuItem>
                  <MenuItem value="cancelled">ملغي</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>حالة الدفع</InputLabel>
                <Select label="حالة الدفع" defaultValue={selectedOrder?.paymentStatus || 'pending'}>
                  <MenuItem value="pending">معلق</MenuItem>
                  <MenuItem value="paid">مدفوع</MenuItem>
                  <MenuItem value="failed">فشل</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="تاريخ الطلب"
                defaultValue={selectedOrder?.orderDate || new Date().toISOString().split('T')[0]}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="تاريخ التسليم المتوقع"
                defaultValue={selectedOrder?.deliveryDate || ''}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="عنوان الشحن"
                placeholder="أدخل عنوان الشحن"
                defaultValue={selectedOrder?.shippingAddress || ''}
                multiline
                rows={2}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="ملاحظات"
                placeholder="أدخل ملاحظات إضافية..."
                defaultValue={selectedOrder?.notes || ''}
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
      <Dialog open={viewDrawer} onClose={() => setViewDrawer(false)} maxWidth="md" fullWidth>
        <DialogTitle>تفاصيل الطلب</DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 60, height: 60, mr: 2 }}>
                  <ShoppingCartIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">{selectedOrder.orderNo}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    العميل: {selectedOrder.customer.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    البريد: {selectedOrder.customer.email}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    الهاتف: {selectedOrder.customer.phone}
                  </Typography>
                  <Chip
                    label={selectedOrder.customer.membershipLevel}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ mt: 1 }}
                  />
                </Box>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    المبلغ الإجمالي
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {formatCurrency(selectedOrder.totalAmount)}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    حالة الطلب
                  </Typography>
                  <Chip
                    label={getStatusLabel(selectedOrder.status)}
                    size="small"
                    color={getStatusColor(selectedOrder.status)}
                  />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    حالة الدفع
                  </Typography>
                  <Chip
                    label={getPaymentStatusLabel(selectedOrder.paymentStatus)}
                    size="small"
                    color={getPaymentStatusColor(selectedOrder.paymentStatus)}
                  />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تاريخ الطلب
                  </Typography>
                  <Typography variant="body1">{formatDate(selectedOrder.orderDate)}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    تاريخ التسليم المتوقع
                  </Typography>
                  <Typography variant="body1">{formatDate(selectedOrder.deliveryDate)}</Typography>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    آخر تعديل
                  </Typography>
                  <Typography variant="body1">{formatDate(selectedOrder.lastModified)}</Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    عنوان الشحن
                  </Typography>
                  <Typography variant="body1">{selectedOrder.shippingAddress}</Typography>
                </Grid>
                {selectedOrder.notes && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      ملاحظات
                    </Typography>
                    <Typography variant="body1">{selectedOrder.notes}</Typography>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDrawer(false)}>إغلاق</Button>
        </DialogActions>
      </Dialog>
      </>
      )}

      {/* Snackbar */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default OrdersList;
