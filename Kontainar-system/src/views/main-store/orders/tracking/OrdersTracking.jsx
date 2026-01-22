import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Card,
  Toolbar,
  Chip,
  Avatar,
  LinearProgress,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TablePagination,
  List,
  ListItem,
  ListItemText,
  Snackbar,
} from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from '@mui/lab';
import {
  Search as SearchIcon,
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  ShoppingCart as ShoppingCartIcon,
  LocalShipping as ShippingIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Visibility as VisibilityIcon,
  Store as StoreIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/shared/breadcrumb/Breadcrumb';
import { useTheme, alpha } from '@mui/material/styles';

const BCrumb = [
  {
    to: '/main-store',
    title: 'الرئيسية',
  },
  {
    to: '/main-store/orders/tracking',
    title: 'تتبع طلبات المتاجر الفرعية',
  },
];

const OrdersTracking = () => {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [storeFilter, setStoreFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [subStores, setSubStores] = useState([]);

  // تحميل الطلبات من localStorage (طلبات المتاجر الفرعية فقط)
  useEffect(() => {
    const loadOrders = () => {
      try {
        const storedOrders = localStorage.getItem('subStoreOrders');
        if (storedOrders) {
          const parsedOrders = JSON.parse(storedOrders);
          setOrders(parsedOrders);
        } else {
          // Mock data للطلبات
          setOrders([
            {
              id: 1,
              orderNo: 'SUB-ORD-001',
              subStoreId: 1,
              subStoreName: 'متجر الإلكترونيات',
              customer: {
                name: 'أحمد محمد',
                email: 'ahmed@example.com',
                phone: '+966501234567',
              },
              totalAmount: 1250.5,
              status: 'processing',
              paymentStatus: 'paid',
              orderDate: '2024-01-15T10:30:00',
              trackingNumber: 'TRK123456789',
              carrier: 'شركة الشحن السريع',
              timeline: [
                { step: 'تم إنشاء الطلب', timestamp: '2024-01-15T10:30:00', status: 'completed' },
                { step: 'تم تأكيد الدفع', timestamp: '2024-01-15T10:35:00', status: 'completed' },
                { step: 'جاري التجهيز', timestamp: '2024-01-15T11:00:00', status: 'current' },
                { step: 'تم التجهيز', timestamp: null, status: 'pending' },
                { step: 'جاري الشحن', timestamp: null, status: 'pending' },
                { step: 'تم التسليم', timestamp: null, status: 'pending' },
              ],
              items: [
                { name: 'لابتوب ديل XPS 13', sku: 'DELL-XPS13-001', quantity: 1, price: 1200.0 },
                { name: 'ماوس لاسلكي', sku: 'MOUSE-WIRELESS-001', quantity: 1, price: 50.5 },
              ],
            },
            {
              id: 2,
              orderNo: 'SUB-ORD-002',
              subStoreId: 2,
              subStoreName: 'متجر الموبايل',
              customer: {
                name: 'فاطمة علي',
                email: 'fatima@example.com',
                phone: '+966502345678',
              },
              totalAmount: 850.75,
              status: 'shipped',
              paymentStatus: 'paid',
              orderDate: '2024-01-14T14:20:00',
              trackingNumber: 'TRK987654321',
              carrier: 'شركة الشحن السريع',
              timeline: [
                { step: 'تم إنشاء الطلب', timestamp: '2024-01-14T14:20:00', status: 'completed' },
                { step: 'تم تأكيد الدفع', timestamp: '2024-01-14T14:25:00', status: 'completed' },
                { step: 'جاري التجهيز', timestamp: '2024-01-14T15:00:00', status: 'completed' },
                { step: 'تم التجهيز', timestamp: '2024-01-14T16:00:00', status: 'completed' },
                { step: 'جاري الشحن', timestamp: '2024-01-15T09:00:00', status: 'current' },
                { step: 'تم التسليم', timestamp: null, status: 'pending' },
              ],
              items: [
                { name: 'هاتف آيفون 15', sku: 'IPHONE-15-001', quantity: 1, price: 800.0 },
                { name: 'حافظة هاتف', sku: 'PHONE-CASE-001', quantity: 1, price: 50.75 },
              ],
            },
          ]);
        }
      } catch (error) {
        console.error('Error loading orders:', error);
        setOrders([]);
      }
    };

    loadOrders();
  }, []);

  // تحميل المتاجر الفرعية
  useEffect(() => {
    const loadSubStores = () => {
      try {
        const stored = localStorage.getItem('subStoresData');
        if (stored) {
          const parsed = JSON.parse(stored);
          setSubStores(parsed.filter((s) => s.status === 'active'));
        } else {
          setSubStores([
            { id: 1, name: 'متجر الإلكترونيات', code: 'electronics' },
            { id: 2, name: 'متجر الموبايل', code: 'mobile' },
            { id: 3, name: 'المتجر المميز', code: 'premium' },
          ]);
        }
      } catch (error) {
        console.error('Error loading sub stores:', error);
        setSubStores([]);
      }
    };

    loadSubStores();
  }, []);

  // فلترة وترتيب الطلبات
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.subStoreName?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchesStore = storeFilter === 'all' || order.subStoreId === parseInt(storeFilter);

      return matchesSearch && matchesStatus && matchesStore;
    });
  }, [orders, searchTerm, statusFilter, storeFilter]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
    setLoading(false);
    setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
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

  const getTimelineColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'current':
        return 'primary';
      case 'pending':
        return 'grey';
      default:
        return 'grey';
    }
  };

  return (
    <PageContainer
      title="تتبع طلبات المتاجر الفرعية"
      description="تتبع ومتابعة طلبات المتاجر الفرعية"
    >
      <Breadcrumb title="تتبع طلبات المتاجر الفرعية" items={BCrumb} />

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="البحث برقم الطلب، اسم العميل، أو رقم التتبع..."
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
            طلبات المتاجر الفرعية ({filteredOrders.length})
          </Typography>
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              جاري التحميل...
            </Typography>
          </Box>
        ) : filteredOrders.length === 0 ? (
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
                  <TableCell>رقم الطلب</TableCell>
                  <TableCell>المتجر الفرعي</TableCell>
                  <TableCell>العميل</TableCell>
                  <TableCell>رقم التتبع</TableCell>
                  <TableCell>حالة الطلب</TableCell>
                  <TableCell>المبلغ</TableCell>
                  <TableCell align="right">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders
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
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {order.trackingNumber || '-'}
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
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {(order.totalAmount || 0).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{' '}
                          ر.س
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="عرض التتبع">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedOrder(order);
                              setOpenViewDialog(true);
                            }}
                          >
                            <VisibilityIcon />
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
              count={filteredOrders.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Tracking Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'info.main' }}>
              <ShippingIcon />
            </Avatar>
            <Box>
              <Typography variant="h6">تتبع الطلب</Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedOrder?.orderNo}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedOrder && (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12 }}>
                <Card variant="outlined" sx={{ p: 2, mb: 2 }}>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        المتجر الفرعي:
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {selectedOrder.subStoreName || '-'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        رقم التتبع:
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                        {selectedOrder.trackingNumber || '-'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        شركة الشحن:
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {selectedOrder.carrier || '-'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        المبلغ الإجمالي:
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: 'success.main' }}>
                        {(selectedOrder.totalAmount || 0).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{' '}
                        ر.س
                      </Typography>
                    </Grid>
                  </Grid>
                </Card>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  خط سير الطلب
                </Typography>
                <Timeline>
                  {selectedOrder.timeline?.map((item, index) => (
                    <TimelineItem key={index}>
                      <TimelineSeparator>
                        <TimelineDot color={getTimelineColor(item.status)}>
                          {item.status === 'completed' ? (
                            <CheckCircleIcon fontSize="small" />
                          ) : item.status === 'current' ? (
                            <ScheduleIcon fontSize="small" />
                          ) : null}
                        </TimelineDot>
                        {index < (selectedOrder.timeline?.length || 0) - 1 && <TimelineConnector />}
                      </TimelineSeparator>
                      <TimelineContent>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {item.step}
                        </Typography>
                        {item.timestamp && (
                          <Typography variant="caption" color="text.secondary">
                            {new Date(item.timestamp).toLocaleString('en-US', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Typography>
                        )}
                      </TimelineContent>
                    </TimelineItem>
                  ))}
                </Timeline>
              </Grid>

              <Grid size={{ xs: 12 }}>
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

export default OrdersTracking;
