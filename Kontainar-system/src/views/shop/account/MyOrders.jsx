import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  Stack,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  alpha,
  Pagination,
} from '@mui/material';
import {
  ShoppingBag as OrdersIcon,
  ShoppingBag,
  Visibility as ViewIcon,
  Receipt as ReceiptIcon,
  LocalShipping as ShippingIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  AccessTime as TimeIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import * as shopApi from '../../../services/shopApi.js';
import { useTranslation } from 'react-i18next';

/**
 * MyOrders
 * صفحة طلباتي بتصميم احترافي (Premium Tables)
 */

const MyOrders = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState('all');
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const fetchOrders = useCallback(async (page = 1, status = 'all') => {
    try {
      setLoading(true);
      setError(null);
      const params = { page, per_page: 10, status: status !== 'all' ? status : undefined };

      const response = await shopApi.getOrders(params);

      // Data Normalization
      let ordersData = [];
      let paginationData = null;

      if (response && response.orders) {
        ordersData = response.orders;
        paginationData = response.pagination;
      } else if (response && response.data) {
        ordersData = response.data;
        paginationData = response.meta || response.pagination;
      } else if (Array.isArray(response)) {
        ordersData = response;
      }

      setOrders(ordersData);

      if (paginationData) {
        setPagination({
          current_page: paginationData.current_page || paginationData.page || 1,
          last_page: paginationData.last_page || paginationData.totalPages || 1,
          per_page: paginationData.per_page || paginationData.limit || 10,
          total: paginationData.total || ordersData.length,
        });
      }
    } catch (err) {
      setError(t('حدث خطأ في تحميل الطلبات. يرجى المحاولة لاحقاً.'));
      // Mock data in case of error for demo purposes
      if (import.meta.env.DEV) {
        setOrders([
          {
            id: 101,
            orderNumber: 'ORD-8854',
            createdAt: '2024-12-20',
            total: 450,
            status: 'delivered',
            items: [{}, {}],
          },
          {
            id: 102,
            orderNumber: 'ORD-8855',
            createdAt: '2024-12-22',
            total: 120,
            status: 'shipped',
            items: [{}],
          },
          {
            id: 103,
            orderNumber: 'ORD-8856',
            createdAt: '2024-12-23',
            total: 890,
            status: 'pending',
            items: [{}, {}, {}],
          },
        ]);
        setLoading(false);
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(1, tabValue);
  }, [fetchOrders, tabValue]);

  const handlePageChange = (event, value) => fetchOrders(value, tabValue);

  const getStatusColor = (status) => {
    const map = {
      pending: 'warning',
      processing: 'info',
      shipped: 'primary',
      delivered: 'success',
      completed: 'success',
      cancelled: 'error',
      refunded: 'default',
    };
    return map[status?.toLowerCase()] || 'default';
  };

  const getStatusLabel = (status) => {
    const map = {
      pending: 'قيد المعالجة',
      processing: 'جاري التجهيز',
      shipped: 'تم الشحن',
      delivered: 'تم التسليم',
      completed: 'مكتمل',
      cancelled: 'ملغي',
      refunded: 'مسترد',
    };
    const key = map[status?.toLowerCase()] || status;
    return t(key);
  };

  const getStatusIcon = (status) => {
    const s = status?.toLowerCase();
    if (s === 'delivered' || s === 'completed') return <CheckCircleIcon fontSize="small" />;
    if (s === 'cancelled') return <CancelIcon fontSize="small" />;
    if (s === 'shipped') return <ShippingIcon fontSize="small" />;
    return <TimeIcon fontSize="small" />;
  };

  return (
    <Box sx={{ minHeight: '80vh' }}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems="center"
        mb={6}
        spacing={2}
      >
        <Box>
          <Typography variant="h4" fontWeight={900} sx={{ mb: 1 }}>
            {t('سجل الطلبات')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('تتبع جميع طلباتك الحالية والسابقة في مكان واحد')}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => fetchOrders(pagination.current_page, tabValue)}
          sx={{ borderRadius: 3, fontWeight: 700 }}
        >
          {t('تحديث القائمة')}
        </Button>
      </Stack>

      {/* Stats Tabs */}
      <Tabs
        value={tabValue}
        onChange={(_, v) => setTabValue(v)}
        sx={{
          mb: 4,
          '& .MuiTabs-indicator': { height: 4, borderRadius: 2 },
          '& .MuiTab-root': { fontSize: '1rem', fontWeight: 700, minHeight: 60 },
        }}
      >
        <Tab value="all" label={t('الكل')} />
        <Tab value="pending" label={t('قيد التنفيذ')} />
        <Tab value="shipped" label={t('تم الشحن')} />
        <Tab value="delivered" label={t('مكتملة')} />
      </Tabs>

      {/* Content */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : orders.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 10, bgcolor: 'background.paper', borderRadius: 8 }}>
          <ShoppingBag sx={{ fontSize: 80, color: 'text.secondary', opacity: 0.3, mb: 2 }} />
          <Typography variant="h6" fontWeight={700}>
            {t('لا توجد طلبات')}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>
            {t('لم تقم بأي عملية شراء حتى الآن.')}
          </Typography>
          <Button
            component={Link}
            to="/products"
            variant="contained"
            size="large"
            sx={{ borderRadius: 999, fontWeight: 700 }}
          >
            {t('تسوق الآن')}
          </Button>
        </Box>
      ) : (
        <>
          {/* Desktop Table */}
          <TableContainer
            component={Card}
            sx={{
              display: { xs: 'none', md: 'block' },
              borderRadius: 6,
              boxShadow: theme.shadows[2],
              overflow: 'hidden',
            }}
          >
            <Table>
              <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>{t('رقم الطلب')}</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>{t('التاريخ')}</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>{t('المنتجات')}</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>{t('الحالة')}</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>{t('الإجمالي')}</TableCell>
                  <TableCell sx={{ fontWeight: 800 }} align="center">
                    {t('الإجراءات')}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <TableRow
                    key={order.id}
                    hover
                    sx={{ '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.02) } }}
                  >
                    <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                      #{order.orderNumber}
                    </TableCell>
                    <TableCell>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString('ar-EG') // Note: locale might need to be dynamic if user wants perfect localization of date format.
                        : '-'}
                    </TableCell>
                    <TableCell>
                      {order.items?.length || 0} {t('منتج')}
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(order.status)}
                        label={getStatusLabel(order.status)}
                        color={getStatusColor(order.status)}
                        size="small"
                        sx={{ fontWeight: 700, borderRadius: 2 }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>
                      {order.total} {t('ر.س')}
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title={t('التفاصيل')}>
                        <IconButton
                          component={Link}
                          to={`/account/orders/${order.id}`}
                          color="primary"
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Mobile Cards */}
          <Stack spacing={2} sx={{ display: { xs: 'flex', md: 'none' } }}>
            {orders.map((order) => (
              <Card key={order.id} sx={{ borderRadius: 4, p: 2 }}>
                <Stack direction="row" justifyContent="space-between" mb={2}>
                  <Typography fontWeight={800} color="primary.main">
                    #{order.orderNumber}
                  </Typography>
                  <Chip
                    size="small"
                    label={getStatusLabel(order.status)}
                    color={getStatusColor(order.status)}
                    sx={{ fontWeight: 700 }}
                  />
                </Stack>
                <Stack spacing={1} mb={2}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary" variant="body2">
                      {t('التاريخ')}
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString('ar-EG')
                        : '-'}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary" variant="body2">
                      {t('الإجمالي')}
                    </Typography>
                    <Typography variant="body2" fontWeight={800}>
                      {order.total} {t('ر.س')}
                    </Typography>
                  </Stack>
                </Stack>
                <Button
                  component={Link}
                  to={`/account/orders/${order.id}`}
                  fullWidth
                  variant="outlined"
                  sx={{ borderRadius: 3 }}
                >
                  {t('عرض التفاصيل')}
                </Button>
              </Card>
            ))}
          </Stack>

          {/* Pagination */}
          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
            <Pagination
              count={pagination.last_page}
              page={pagination.current_page}
              onChange={handlePageChange}
              shape="rounded"
              color="primary"
              size="large"
            />
          </Box>
        </>
      )}
    </Box>
  );
};

export default MyOrders;
