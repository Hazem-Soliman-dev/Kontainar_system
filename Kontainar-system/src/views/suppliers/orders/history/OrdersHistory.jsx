import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  IconButton,
  Grid,
  Card,
  CardContent,
  Drawer,
  Divider,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Snackbar,
  Alert,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
} from '@mui/material';
import { Avatar, alpha } from '@mui/material';
import {
  IconSearch,
  IconEye,
  IconDownload,
  IconShoppingCart,
  IconCurrencyDollar,
  IconCheck,
  IconClock,
  IconX,
  IconEdit,
  IconNotes,
} from '@tabler/icons-react';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/shared/breadcrumb/Breadcrumb';
import DashboardCard from '../../../../components/shared/DashboardCard';
import { StatusChip, downloadOrderPdf } from '../common/shared';
import { useTheme } from '@mui/material/styles';
import * as supplierApi from '../../../../services/supplierApi';

const OrdersHistory = () => {
  const { supplierId } = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  const theme = useTheme();
  const [statusFilter, setStatusFilter] = useState('الكل');
  const [openViewDrawer, setOpenViewDrawer] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [openNotesDialog, setOpenNotesDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // API state
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const BCrumb = [
    {
      to: `/suppliers/${supplierId}`,
      title: 'الرئيسية',
    },
    {
      title: 'سجل الطلبات',
    },
  ];

  // Fetch orders from API
  useEffect(() => {
    fetchOrders();
  }, [supplierId]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await supplierApi.getOrderHistory(supplierId);
      
      if (response.success || response.data) {
        const ordersFromApi = response.data || response;
        const ordersList = Array.isArray(ordersFromApi) ? ordersFromApi : ordersFromApi.data || [];
        
        // Transform API data to match component's expected format
        const transformedOrders = ordersList.map(order => ({
          id: order.order_number || `ORD-${order.id}`,
          date: order.created_at ? new Date(order.created_at).toISOString().split('T')[0] : '',
          customerName: order.customer?.name || order.customer_name || 'عميل',
          products: order.items_count || order.items?.length || 0,
          totalAmount: parseFloat(order.total_amount) || parseFloat(order.total) || 0,
          status: order.status_arabic || getStatusArabic(order.status),
          deliveryDate: order.delivery_date ? new Date(order.delivery_date).toISOString().split('T')[0] : '-',
          notes: order.notes || '',
        }));
        
        setOrders(transformedOrders);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('حدث خطأ أثناء تحميل الطلبات');
    } finally {
      setLoading(false);
    }
  };

  const getStatusArabic = (status) => {
    const statusMap = {
      'completed': 'مكتمل',
      'pending': 'قيد المراجعة',
      'processing': 'قيد التنفيذ',
      'shipped': 'قيد التوصيل',
      'cancelled': 'ملغى',
      'delivered': 'مكتمل',
    };
    return statusMap[status?.toLowerCase()] || status || 'قيد المراجعة';
  };

  // status colors are unified in shared helpers

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setOpenViewDrawer(true);
  };

  const handleUpdateStatus = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setOpenStatusDialog(true);
  };

  const handleAddNotes = (order) => {
    setSelectedOrder(order);
    setNotes(order.notes || '');
    setOpenNotesDialog(true);
  };

  const handleSaveStatus = () => {
    setSnackbar({
      open: true,
      message: 'تم تحديث حالة الطلب بنجاح',
      severity: 'success',
    });
    setOpenStatusDialog(false);
  };

  const handleSaveNotes = () => {
    setSnackbar({
      open: true,
      message: 'تم حفظ الملاحظات بنجاح',
      severity: 'success',
    });
    setOpenNotesDialog(false);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const filteredOrders = orders.filter(
    (order) =>
      (statusFilter === 'الكل' || order.status === statusFilter) &&
      (order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  // Calculate order statistics
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === 'مكتمل').length;
  const pendingOrders = orders.filter(
    (o) => o.status === 'قيد التنفيذ' || o.status === 'قيد المراجعة',
  ).length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  const orderStatsCards = [
    {
      title: 'إجمالي الطلبات',
      value: totalOrders,
      icon: IconShoppingCart,
      color: 'primary',
    },
    {
      title: 'طلبات مكتملة',
      value: completedOrders,
      icon: IconCheck,
      color: 'success',
    },
    {
      title: 'قيد التنفيذ',
      value: pendingOrders,
      icon: IconClock,
      color: 'warning',
    },
    {
      title: 'إجمالي الإيرادات',
      value: `${(totalRevenue / 1000).toFixed(0)}K ر.س`,
      icon: IconCurrencyDollar,
      color: 'info',
    },
  ];

  // Loading state
  if (loading) {
    return (
      <PageContainer title="سجل الطلبات" description="عرض سجل جميع الطلبات">
        <Breadcrumb title="سجل الطلبات" items={BCrumb} />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      </PageContainer>
    );
  }

  // Error state
  if (error) {
    return (
      <PageContainer title="سجل الطلبات" description="عرض سجل جميع الطلبات">
        <Breadcrumb title="سجل الطلبات" items={BCrumb} />
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      </PageContainer>
    );
  }

  return (
    <PageContainer title="سجل الطلبات" description="عرض سجل جميع الطلبات">
      <Breadcrumb title="سجل الطلبات" items={BCrumb} />

      <Box>
        {/* Order Statistics */}
        <Grid container spacing={3} mb={3}>
          {orderStatsCards.map((stat, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Card
                sx={{
                  p: 3,
                  textAlign: 'center',
                  flexDirection: 'row',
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
                  '& .stat-icon': {
                    transform: 'scale(1.1)',
                  },
                }}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" width="180px" height="90px" margin="auto" flexDirection="column" justifyContent="center">
                    <Box display="flex" alignItems="center" width="60px" height="60px" margin="auto" flexDirection="column" justifyContent="center" mb={2}>
                      <Avatar sx={{ bgcolor: alpha(theme.palette[stat.color].main, 0.1), color: theme.palette[stat.color].main, width: 60, height: 60, justifyContent: 'center' }}>
                        <stat.icon />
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
          ))}
        </Grid>

        {/* Orders History Table */}
        <DashboardCard
          title="سجل الطلبات"
          subtitle="عرض جميع الطلبات السابقة"
          action={
            <Box display="flex" gap={2}>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>الحالة</InputLabel>
                <Select
                  value={statusFilter}
                  label="الحالة"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="الكل">الكل</MenuItem>
                  <MenuItem value="مكتمل">مكتمل</MenuItem>
                  <MenuItem value="قيد التنفيذ">قيد التنفيذ</MenuItem>
                  <MenuItem value="ملغى">ملغى</MenuItem>
                </Select>
              </FormControl>
              <TextField
                size="small"
                placeholder="بحث..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconSearch size={20} />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          }
        >
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow>
                  <TableCell>رقم الطلب</TableCell>
                  <TableCell>التاريخ</TableCell>
                  <TableCell>العميل</TableCell>
                  <TableCell align="center">المنتجات</TableCell>
                  <TableCell align="center">المبلغ (ر.س)</TableCell>
                  <TableCell align="center">تاريخ التسليم</TableCell>
                  <TableCell align="center">الحالة</TableCell>
                  <TableCell align="center">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={700} color="primary">
                        {order.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{order.date}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {order.customerName}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={order.products} size="small" color="primary" />
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="subtitle2" fontWeight={600} color="success.main">
                        {order.totalAmount.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">{order.deliveryDate}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <StatusChip label={order.status} />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Tooltip title="عرض التفاصيل">
                          <IconButton
                            color="primary"
                            size="small"
                            onClick={() => handleViewOrder(order)}
                          >
                            <IconEye size={18} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="تحديث الحالة">
                          <IconButton
                            color="secondary"
                            size="small"
                            onClick={() => handleUpdateStatus(order)}
                          >
                            <IconEdit size={18} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="إضافة ملاحظات">
                          <IconButton
                            color="warning"
                            size="small"
                            onClick={() => handleAddNotes(order)}
                          >
                            <IconNotes size={18} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="تحميل الفاتورة">
                          <IconButton
                            color="info"
                            size="small"
                            onClick={() => downloadOrderPdf(order.id)}
                          >
                            <IconDownload size={18} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DashboardCard>

        {/* View Order Drawer */}
        <Drawer
          anchor="left"
          open={openViewDrawer}
          onClose={() => setOpenViewDrawer(false)}
          PaperProps={{ sx: { width: { xs: '100%', sm: 500 } } }}
        >
          {selectedOrder && (
            <Box sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h5" fontWeight={600}>
                  تفاصيل الطلب
                </Typography>
                <IconButton onClick={() => setOpenViewDrawer(false)}>
                  <IconX />
                </IconButton>
              </Box>
              <Divider sx={{ mb: 3 }} />

              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">
                    رقم الطلب
                  </Typography>
                  <Typography variant="h6" fontWeight={600} color="primary">
                    {selectedOrder.id}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">
                    العميل
                  </Typography>
                  <Typography variant="h6" fontWeight={600}>
                    {selectedOrder.customerName}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">
                    تاريخ الطلب
                  </Typography>
                  <Typography variant="body1">{selectedOrder.date}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">
                    عدد المنتجات
                  </Typography>
                  <Typography variant="h6" fontWeight={600}>
                    {selectedOrder.products}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">
                    المبلغ الإجمالي
                  </Typography>
                  <Typography variant="h6" fontWeight={600} color="success.main">
                    {selectedOrder.totalAmount.toLocaleString()} ر.س
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">
                    تاريخ التسليم
                  </Typography>
                  <Typography variant="body1">{selectedOrder.deliveryDate}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="textSecondary">
                    الحالة
                  </Typography>
                  <StatusChip label={selectedOrder.status} />
                </Box>
              </Stack>

              <Box mt={4}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<IconDownload />}
                  onClick={() => downloadOrderPdf(selectedOrder.id)}
                >
                  تحميل الفاتورة
                </Button>
              </Box>
            </Box>
          )}
        </Drawer>

        {/* Update Status Dialog */}
        <Dialog
          open={openStatusDialog}
          onClose={() => setOpenStatusDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>تحديث حالة الطلب</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                الطلب: {selectedOrder?.id}
              </Typography>
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>الحالة الجديدة</InputLabel>
                <Select
                  value={newStatus}
                  label="الحالة الجديدة"
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <MenuItem value="قيد المراجعة">قيد المراجعة</MenuItem>
                  <MenuItem value="قيد التنفيذ">قيد التنفيذ</MenuItem>
                  <MenuItem value="قيد التوصيل">قيد التوصيل</MenuItem>
                  <MenuItem value="مكتمل">مكتمل</MenuItem>
                  <MenuItem value="ملغى">ملغى</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenStatusDialog(false)}>إلغاء</Button>
            <Button variant="contained" onClick={handleSaveStatus}>
              حفظ
            </Button>
          </DialogActions>
        </Dialog>

        {/* Add Notes Dialog */}
        <Dialog
          open={openNotesDialog}
          onClose={() => setOpenNotesDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>إضافة ملاحظات للطلب</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                الطلب: {selectedOrder?.id}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="الملاحظات"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                sx={{ mt: 2 }}
                placeholder="أضف ملاحظاتك هنا..."
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenNotesDialog(false)}>إلغاء</Button>
            <Button variant="contained" onClick={handleSaveNotes}>
              حفظ
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </PageContainer>
  );
};

export default OrdersHistory;
