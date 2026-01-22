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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  HourglassEmpty as PendingIcon,
  ShoppingCart as OrderIcon,
} from '@mui/icons-material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';

const PendingOrdersList = () => {
  const theme = useTheme();
  
  const BCrumb = [
    { to: '/main-store/dashboard', title: 'لوحة التحكم' },
    { to: '/main-store/store-orders/list', title: 'الطلبات' },
    { title: 'الطلبات الجديدة' },
  ];

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  // Dialog States
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // 'approve' or 'reject'
  const [actionLoading, setActionLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    // Mock data for pending orders
    setTimeout(() => {
      setOrders([
        { id: 'ORD-001001', customer: { name: 'أحمد محمد', email: 'ahmed@example.com', phone: '0501234567' }, items: 3, total: 1250, date: '2024-01-15 10:30', status: 'pending' },
        { id: 'ORD-001002', customer: { name: 'سارة خالد', email: 'sara@example.com', phone: '0507654321' }, items: 5, total: 2100, date: '2024-01-15 09:15', status: 'pending' },
        { id: 'ORD-001003', customer: { name: 'محمد علي', email: 'mohamed@example.com', phone: '0509876543' }, items: 2, total: 850, date: '2024-01-15 08:45', status: 'pending' },
        { id: 'ORD-001004', customer: { name: 'فاطمة أحمد', email: 'fatima@example.com', phone: '0502345678' }, items: 4, total: 1750, date: '2024-01-14 16:20', status: 'pending' },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setViewDialogOpen(true);
  };

  const handleActionClick = (order, action) => {
    setSelectedOrder(order);
    setConfirmAction(action);
    setConfirmDialogOpen(true);
  };

  const handleConfirmAction = async () => {
    try {
      setActionLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (confirmAction === 'approve') {
        setOrders(orders.filter(o => o.id !== selectedOrder.id));
        setSnackbar({ open: true, message: `تم قبول الطلب ${selectedOrder.id} بنجاح`, severity: 'success' });
      } else {
        setOrders(orders.filter(o => o.id !== selectedOrder.id));
        setSnackbar({ open: true, message: `تم رفض الطلب ${selectedOrder.id}`, severity: 'warning' });
      }
    } catch (err) {
      setSnackbar({ open: true, message: 'حدث خطأ', severity: 'error' });
    } finally {
      setActionLoading(false);
      setConfirmDialogOpen(false);
      setSelectedOrder(null);
      setConfirmAction(null);
    }
  };

  const filteredOrders = orders.filter(order => 
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PageContainer title="الطلبات الجديدة" description="إدارة الطلبات المعلقة">
      <Breadcrumb title="الطلبات الجديدة" items={BCrumb} />

      <Box>
        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ p: 2, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)} 0%, ${alpha(theme.palette.warning.main, 0.05)} 100%)` }}>
              <CardContent sx={{ p: 0 }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: theme.palette.warning.main }}>
                    <PendingIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>{orders.length}</Typography>
                    <Typography variant="body2" color="text.secondary">طلبات في الانتظار</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ p: 2, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)` }}>
              <CardContent sx={{ p: 0 }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                    <OrderIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>{orders.reduce((sum, o) => sum + o.total, 0).toLocaleString()} ر.س</Typography>
                    <Typography variant="body2" color="text.secondary">إجمالي قيمة الطلبات</Typography>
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
              placeholder="بحث عن طلب..."
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
              sx={{ minWidth: 300 }}
            />
            <Typography variant="body2" color="text.secondary">
              {orders.length} طلبات تنتظر المراجعة
            </Typography>
          </Stack>
        </Paper>

        {/* Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>
          ) : orders.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">لا توجد طلبات معلقة</Typography>
            </Box>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <TableCell>رقم الطلب</TableCell>
                    <TableCell>العميل</TableCell>
                    <TableCell>عدد المنتجات</TableCell>
                    <TableCell>المبلغ الإجمالي</TableCell>
                    <TableCell>تاريخ الطلب</TableCell>
                    <TableCell align="center">الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((order) => (
                    <TableRow key={order.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600} color="primary">{order.id}</Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main, width: 36, height: 36 }}>
                            {order.customer.name[0]}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>{order.customer.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{order.customer.phone}</Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip label={`${order.items} منتجات`} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{order.total.toLocaleString()} ر.س</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{order.date}</Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="عرض التفاصيل">
                          <IconButton size="small" color="info" onClick={() => handleViewOrder(order)}>
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="قبول الطلب">
                          <IconButton size="small" color="success" onClick={() => handleActionClick(order, 'approve')}>
                            <ApproveIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="رفض الطلب">
                          <IconButton size="small" color="error" onClick={() => handleActionClick(order, 'reject')}>
                            <RejectIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredOrders.length}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                labelRowsPerPage="عدد الصفوف:"
              />
            </>
          )}
        </Paper>
      </Box>

      {/* View Order Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>تفاصيل الطلب</DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Box sx={{ p: 2, bgcolor: alpha(theme.palette.primary.main, 0.05), borderRadius: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>{selectedOrder.id}</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">العميل</Typography>
                    <Typography variant="body2">{selectedOrder.customer.name}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">الهاتف</Typography>
                    <Typography variant="body2">{selectedOrder.customer.phone}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">البريد الإلكتروني</Typography>
                    <Typography variant="body2">{selectedOrder.customer.email}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">تاريخ الطلب</Typography>
                    <Typography variant="body2">{selectedOrder.date}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">عدد المنتجات</Typography>
                    <Typography variant="body2">{selectedOrder.items}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">المبلغ الإجمالي</Typography>
                    <Typography variant="body2" fontWeight={700}>{selectedOrder.total.toLocaleString()} ر.س</Typography>
                  </Grid>
                </Grid>
              </Box>
              <Stack direction="row" spacing={2}>
                <Button fullWidth variant="contained" color="success" startIcon={<ApproveIcon />} onClick={() => { setViewDialogOpen(false); handleActionClick(selectedOrder, 'approve'); }}>
                  قبول الطلب
                </Button>
                <Button fullWidth variant="outlined" color="error" startIcon={<RejectIcon />} onClick={() => { setViewDialogOpen(false); handleActionClick(selectedOrder, 'reject'); }}>
                  رفض الطلب
                </Button>
              </Stack>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>إغلاق</Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Action Dialog */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle>
          {confirmAction === 'approve' ? 'تأكيد قبول الطلب' : 'تأكيد رفض الطلب'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {confirmAction === 'approve' 
              ? 'هل أنت متأكد من قبول هذا الطلب؟ سيتم إرسال إشعار للعميل.' 
              : 'هل أنت متأكد من رفض هذا الطلب؟ سيتم إشعار العميل بالرفض.'}
          </Typography>
          {selectedOrder && (
            <Typography fontWeight="bold" sx={{ mt: 1 }}>{selectedOrder.id}</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)} color="inherit">إلغاء</Button>
          <Button 
            variant="contained" 
            color={confirmAction === 'approve' ? 'success' : 'error'} 
            onClick={handleConfirmAction} 
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={20} /> : (confirmAction === 'approve' ? 'قبول' : 'رفض')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default PendingOrdersList;
