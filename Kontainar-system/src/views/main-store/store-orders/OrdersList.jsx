import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Stack,
  InputAdornment,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Visibility as ViewIcon,
  Search as SearchIcon,
  ShoppingCart as OrdersIcon,
  LocalShipping as ShippingIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';

import mainStoreApi from '../../../services/mainStoreApi';

const OrdersList = () => {
  const theme = useTheme();
  
  const BCrumb = [
    { to: '/main-store/dashboard', title: 'لوحة التحكم' },
    { title: 'الطلبات' },
  ];

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    completed: 0,
  });

  // Action States
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await mainStoreApi.getStoreOrders();
        const orderList = response.data || [];
        setOrders(orderList);
        
        const pending = orderList.filter(o => o.status === 'pending').length;
        const processing = orderList.filter(o => o.status === 'processing').length;
        const completed = orderList.filter(o => o.status === 'completed' || o.status === 'delivered').length;
        
        setStats({
          total: orderList.length,
          pending,
          processing,
          completed,
        });
      } catch (err) {
        console.error('Error fetching orders:', err);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusConfig = (status) => {
    const configs = {
      pending: { label: 'قيد الانتظار', color: 'warning', icon: <PendingIcon fontSize="small" /> },
      processing: { label: 'قيد التجهيز', color: 'info', icon: <ShippingIcon fontSize="small" /> },
      shipped: { label: 'تم الشحن', color: 'primary', icon: <ShippingIcon fontSize="small" /> },
      completed: { label: 'مكتمل', color: 'success', icon: <CheckCircleIcon fontSize="small" /> },
      delivered: { label: 'تم التسليم', color: 'success', icon: <CheckCircleIcon fontSize="small" /> },
      cancelled: { label: 'ملغي', color: 'error', icon: <CancelIcon fontSize="small" /> },
    };
    return configs[status] || configs.pending;
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setViewDialogOpen(true);
  };

  const filteredOrders = orders.filter(order => {
    const orderNumber = order.order_number || '';
    const customerName = order.customer?.name || '';
    const matchesSearch = orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <PageContainer title="إدارة الطلبات" description="إدارة طلبات المتجر">
      <Breadcrumb title="الطلبات" items={BCrumb} />

      <Box>
        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {[
            { label: 'إجمالي الطلبات', value: stats.total, icon: <OrdersIcon />, color: 'primary' },
            { label: 'قيد الانتظار', value: stats.pending, icon: <PendingIcon />, color: 'warning' },
            { label: 'قيد التجهيز', value: stats.processing, icon: <ShippingIcon />, color: 'info' },
            { label: 'مكتملة', value: stats.completed, icon: <CheckCircleIcon />, color: 'success' },
          ].map((stat, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  p: 2,
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${alpha(theme.palette[stat.color].main, 0.1)} 0%, ${alpha(theme.palette[stat.color].main, 0.05)} 100%)`,
                  border: `1px solid ${alpha(theme.palette[stat.color].main, 0.2)}`,
                }}
              >
                <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Box sx={{ color: theme.palette[stat.color].main }}>
                      {stat.icon}
                    </Box>
                    <Box>
                      <Typography variant="h4" fontWeight={700}>{stat.value}</Typography>
                      <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Toolbar */}
        <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <TextField
              placeholder="بحث عن طلب..."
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
              sx={{ minWidth: 250 }}
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>الحالة</InputLabel>
              <Select
                value={statusFilter}
                label="الحالة"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="pending">قيد الانتظار</MenuItem>
                <MenuItem value="processing">قيد التجهيز</MenuItem>
                <MenuItem value="shipped">تم الشحن</MenuItem>
                <MenuItem value="completed">مكتمل</MenuItem>
                <MenuItem value="cancelled">ملغي</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Paper>

        {/* Orders Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>جاري تحميل الطلبات...</Typography>
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <TableCell>رقم الطلب</TableCell>
                    <TableCell>العميل</TableCell>
                    <TableCell>عدد المنتجات</TableCell>
                    <TableCell>المجموع</TableCell>
                    <TableCell>حالة الدفع</TableCell>
                    <TableCell>حالة الطلب</TableCell>
                    <TableCell>التاريخ</TableCell>
                    <TableCell align="center">الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((order) => {
                      const statusConfig = getStatusConfig(order.status);
                      return (
                        <TableRow key={order.id} hover>
                          <TableCell>
                            <Typography fontWeight={600}>#{order.order_number}</Typography>
                          </TableCell>
                          <TableCell>{order.customer?.name || '-'}</TableCell>
                          <TableCell>{order.items_count || 0}</TableCell>
                          <TableCell>
                            <Typography fontWeight={600}>{order.total} ر.س</Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={order.payment_status === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                              color={order.payment_status === 'paid' ? 'success' : 'warning'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              icon={statusConfig.icon}
                              label={statusConfig.label}
                              color={statusConfig.color}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            {new Date(order.created_at).toLocaleDateString('ar-SA')}
                          </TableCell>
                          <TableCell align="center">
                            <Tooltip title="عرض التفاصيل">
                              <IconButton size="small" color="primary" onClick={() => handleViewOrder(order)}>
                                <ViewIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredOrders.length}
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

      {/* Order Details Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>تفاصيل الطلب #{selectedOrder?.order_number}</DialogTitle>
        <DialogContent dividers>
          {selectedOrder && (
            <Box>
              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>معلومات العميل</Typography>
                    <Typography><strong>الاسم:</strong> {selectedOrder.customer?.name}</Typography>
                    <Typography><strong>البريد الإلكتروني:</strong> {selectedOrder.customer?.email}</Typography>
                    <Typography><strong>الهاتف:</strong> {selectedOrder.customer?.phone || '-'}</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>معلومات الشحن</Typography>
                    <Typography><strong>العنوان:</strong> {selectedOrder.address || 'غير محدد'}</Typography>
                    <Typography><strong>تاريخ الطلب:</strong> {new Date(selectedOrder.created_at).toLocaleString('ar-SA')}</Typography>
                    <Box sx={{ mt: 1 }}>
                      <Chip 
                        label={getStatusConfig(selectedOrder.status).label} 
                        color={getStatusConfig(selectedOrder.status).color} 
                        size="small"
                      />
                    </Box>
                  </Paper>
                </Grid>
              </Grid>

              <Typography variant="h6" gutterBottom>المنتجات</Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>المنتج</TableCell>
                    <TableCell align="center">الكمية</TableCell>
                    <TableCell align="right">السعر</TableCell>
                    <TableCell align="right">الإجمالي</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell align="center">{item.quantity}</TableCell>
                        <TableCell align="right">{item.price} ر.س</TableCell>
                        <TableCell align="right">{item.total} ر.س</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center">لا توجد تفاصيل للمنتجات</TableCell>
                    </TableRow>
                  )}
                  <TableRow>
                    <TableCell colSpan={3} align="right" sx={{ fontWeight: 'bold' }}>المجموع الكلي</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>{selectedOrder.total} ر.س</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>إغلاق</Button>
          <Button variant="contained" color="primary">طباعة الفاتورة</Button>
        </DialogActions>
      </Dialog>
    </PageContainer>
  );
};

export default OrdersList;
