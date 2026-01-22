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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Avatar,
  LinearProgress,
  TableSortLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  VisibilityOutlined as ViewIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as AttachMoneyIcon,
  Store as StoreIcon,
  Schedule as ScheduleIcon,
  LocalShipping as ShippingIcon,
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
    to: '/main-store/orders/list',
    title: 'طلبات المتاجر الفرعية',
  },
];

const OrdersList = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [storeFilter, setStoreFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState('orderDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [subStores, setSubStores] = useState([]);

  // Fallback to localStorage for demo/offline mode
  const loadFromLocalStorage = () => {
    try {
      const storedOrders = localStorage.getItem('subStoreOrders');
      if (storedOrders) {
        const parsedOrders = JSON.parse(storedOrders);
        setOrders(parsedOrders);
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      setOrders([]);
    }
  };

  // تحميل الطلبات من API
  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await mainStoreApi.getAllSubStoreOrders();
      // Ensure we get an array, handling { data: [...] } or direct array or { ... }
      const ordersData = Array.isArray(response) ? response : (response.data || []);
      
      // Transform API data to component format
      const formattedOrders = ordersData.map(order => ({
        id: order.id,
        orderNo: order.order_number || `SUB-ORD-${order.id}`,
        subStoreId: order.sub_store_id || order.subStoreId,
        subStoreName: order.sub_store?.name || order.subStoreName || 'Unknown Store',
        customer: {
          name: order.customer?.name || order.customer_name || '',
          email: order.customer?.email || order.customer_email || '',
          phone: order.customer?.phone || order.customer_phone || '',
        },
        totalAmount: parseFloat(order.total_amount || order.total || order.totalAmount || 0),
        status: order.status || 'pending',
        paymentStatus: order.payment_status || order.paymentStatus || 'pending',
        orderDate: order.created_at || order.orderDate,
        items: order.items || [],
      }));
      
      setOrders(formattedOrders);
      // Also save to localStorage for offline access
      localStorage.setItem('subStoreOrders', JSON.stringify(formattedOrders));
    } catch (error) {
      console.error('Error loading orders from API, falling back to localStorage:', error);
      loadFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  // تحميل الطلبات من API
  useEffect(() => {
    loadOrders();
  }, []);

  // تحميل المتاجر الفرعية من API
  const loadSubStores = async () => {
    try {
      const response = await mainStoreApi.getSubStores();
      const stores = response.data || response || [];
      setSubStores(stores.filter((s) => s.status === 'active'));
    } catch (error) {
      console.error('Error loading sub stores:', error);
      // Fallback to localStorage
      try {
        const stored = localStorage.getItem('subStoresData');
        if (stored) {
          const parsed = JSON.parse(stored);
          setSubStores(parsed.filter((s) => s.status === 'active'));
        }
      } catch (e) {
        setSubStores([]);
      }
    }
  };

  // تحميل المتاجر الفرعية
  useEffect(() => {
    loadSubStores();
  }, []);

  // فلترة وترتيب الطلبات
  const filteredAndSortedOrders = useMemo(() => {
    let filtered = orders.filter((order) => {
      const matchesSearch =
        order.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.subStoreName?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchesStore = storeFilter === 'all' || order.subStoreId === parseInt(storeFilter);

      return matchesSearch && matchesStatus && matchesStore;
    });

    // ترتيب الطلبات
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'orderDate') {
        aValue = new Date(aValue || 0).getTime();
        bValue = new Date(bValue || 0).getTime();
      } else if (typeof aValue === 'string') {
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
  }, [orders, searchTerm, statusFilter, storeFilter, sortBy, sortOrder]);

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

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadOrders();
      await loadSubStores();
      setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'فشل تحديث البيانات', severity: 'error' });
    } finally {
      setIsRefreshing(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'processing':
        return 'info';
      case 'shipped':
        return 'primary';
      case 'delivered':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'قيد الانتظار',
      processing: 'جاري المعالجة',
      shipped: 'تم الشحن',
      delivered: 'تم التسليم',
      cancelled: 'ملغي',
    };
    return labels[status] || status;
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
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

  const getPaymentStatusLabel = (status) => {
    const labels = {
      paid: 'مدفوع',
      pending: 'قيد الانتظار',
      failed: 'فشل',
    };
    return labels[status] || status;
  };

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'pending').length;
    const processingOrders = orders.filter((o) => o.status === 'processing').length;
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    return {
      totalOrders,
      pendingOrders,
      processingOrders,
      totalRevenue,
    };
  }, [orders]);

  return (
    <PageContainer title="طلبات المتاجر الفرعية" description="عرض وإدارة طلبات المتاجر الفرعية">
      <Breadcrumb title="طلبات المتاجر الفرعية" items={BCrumb} />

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
                <ShoppingCartIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {stats.totalOrders}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي الطلبات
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
                <ScheduleIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {stats.pendingOrders}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                طلبات قيد الانتظار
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
                <ShippingIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {stats.processingOrders}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                طلبات قيد المعالجة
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
              placeholder="البحث في الطلبات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>حالة الطلب</InputLabel>
              <Select
                value={statusFilter}
                label="حالة الطلب"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="pending">قيد الانتظار</MenuItem>
                <MenuItem value="processing">جاري المعالجة</MenuItem>
                <MenuItem value="shipped">تم الشحن</MenuItem>
                <MenuItem value="delivered">تم التسليم</MenuItem>
                <MenuItem value="cancelled">ملغي</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>المتجر الفرعي</InputLabel>
              <Select
                value={storeFilter}
                label="المتجر الفرعي"
                onChange={(e) => setStoreFilter(e.target.value)}
              >
                <MenuItem value="all">الكل</MenuItem>
                {subStores.map((store) => (
                  <MenuItem key={store.id} value={store.id}>
                    {store.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={isRefreshing}
              fullWidth
            >
              تحديث
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Orders Table */}
      <Paper>
        <Toolbar sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ flex: 1 }}>
            طلبات المتاجر الفرعية ({filteredAndSortedOrders.length})
          </Typography>
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              جاري التحميل...
            </Typography>
          </Box>
        ) : filteredAndSortedOrders.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <ShoppingCartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              لا توجد طلبات
            </Typography>
            <Typography variant="body2" color="text.secondary">
              لا توجد طلبات من المتاجر الفرعية حالياً
            </Typography>
          </Box>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'orderNo'}
                      direction={sortBy === 'orderNo' ? sortOrder : 'asc'}
                      onClick={() => handleSort('orderNo')}
                    >
                      رقم الطلب
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>المتجر الفرعي</TableCell>
                  <TableCell>العميل</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'orderDate'}
                      direction={sortBy === 'orderDate' ? sortOrder : 'asc'}
                      onClick={() => handleSort('orderDate')}
                    >
                      تاريخ الطلب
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
                  <TableCell align="right">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAndSortedOrders
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((order) => (
                    <TableRow key={order.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {order.orderNo}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={order.subStoreName || 'متجر غير معروف'}
                          size="small"
                          icon={<StoreIcon />}
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {order.customer?.name || '-'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {order.customer?.email || '-'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {order.orderDate
                            ? new Date(order.orderDate).toLocaleString('en-US', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'success.main' }}>
                          {(order.totalAmount || 0).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{' '}
                          ر.س
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(order.status)}
                          size="small"
                          color={getStatusColor(order.status)}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getPaymentStatusLabel(order.paymentStatus)}
                          size="small"
                          color={getPaymentStatusColor(order.paymentStatus)}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="عرض التفاصيل">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedOrder(order);
                              setOpenViewDialog(true);
                            }}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredAndSortedOrders.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* View Order Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'info.main' }}>
              <ViewIcon />
            </Avatar>
            <Box>
              <Typography variant="h6">تفاصيل الطلب</Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedOrder?.orderNo}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedOrder && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                    معلومات الطلب
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemText primary="رقم الطلب" secondary={selectedOrder.orderNo} />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="المتجر الفرعي"
                        secondary={selectedOrder.subStoreName || '-'}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="تاريخ الطلب"
                        secondary={
                          selectedOrder.orderDate
                            ? new Date(selectedOrder.orderDate).toLocaleString('en-US', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '-'
                        }
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="حالة الطلب"
                        secondary={
                          <Chip
                            label={getStatusLabel(selectedOrder.status)}
                            size="small"
                            color={getStatusColor(selectedOrder.status)}
                          />
                        }
                      />
                    </ListItem>
                  </List>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                    معلومات العميل
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemText
                        primary="الاسم"
                        secondary={selectedOrder.customer?.name || '-'}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="البريد الإلكتروني"
                        secondary={selectedOrder.customer?.email || '-'}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText
                        primary="الهاتف"
                        secondary={selectedOrder.customer?.phone || '-'}
                      />
                    </ListItem>
                  </List>
                </Card>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                    المنتجات ({selectedOrder.items?.length || 0})
                  </Typography>
                  <List>
                    {selectedOrder.items?.map((item, index) => (
                      <ListItem key={index}>
                        <ListItemText
                          primary={item.name}
                          secondary={`SKU: ${item.sku} | الكمية: ${item.quantity} | السعر: ${(
                            item.price || 0
                          ).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })} ر.س`}
                        />
                      </ListItem>
                    ))}
                  </List>
                  <Divider sx={{ my: 2 }} />
                  <Box
                    sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <Typography variant="h6">المبلغ الإجمالي:</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.main' }}>
                      {(selectedOrder.totalAmount || 0).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{' '}
                      ر.س
                    </Typography>
                  </Box>
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setOpenViewDialog(false)} variant="outlined">
            إغلاق
          </Button>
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
    </PageContainer>
  );
};

export default OrdersList;
