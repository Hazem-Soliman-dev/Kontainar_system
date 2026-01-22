import React from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Paper,
  Stack,
  Chip,
  Avatar,
  IconButton,
  Button,
  useTheme,
  alpha,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
} from '@mui/material';
import {
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as MoneyIcon,
  Inventory as InventoryIcon,
  People as PeopleIcon,
  ArrowForward as ArrowForwardIcon,
  Refresh as RefreshIcon,
  LocalShipping as ShippingIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import dashboardAPI from '../../../api/system/dashboard';
import { LineChart } from '@mui/x-charts/LineChart';

const SystemDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(true);
  const [range, setRange] = React.useState('30d');
  const [dashboardData, setDashboardData] = React.useState({
    overview: {
      totalOrders: 0,
      totalRevenue: 0,
      totalProducts: 0,
      totalCustomers: 0,
      activeStores: 0,
      pendingOrders: 0,
      lowStockItems: 0,
    },
    charts: [], // { date, revenue, orders }
    recentOrders: [],
    topProducts: [],
    alerts: [],
  });

  const loadDashboardData = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await dashboardAPI.getStatistics(range);
      if (response.success && response.data) {
        setDashboardData((prev) => ({ ...prev, ...response.data }));
      }
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    } finally {
      setIsLoading(false);
    }
  }, [range]);

  React.useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const currencyFormatter = new Intl.NumberFormat('ar-SA', {
    style: 'currency',
    currency: 'SAR',
    maximumFractionDigits: 0,
  });

  // --- Components ---

  const KpiCard = ({ title, value, icon, color, subtitle }) => (
    <Card
      sx={{
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 4,
        boxShadow: theme.shadows[2],
        border: '1px solid',
        borderColor: 'divider',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: theme.shadows[8],
          borderColor: `${color}.main`,
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 100,
          height: 100,
          borderRadius: '50%',
          bgcolor: alpha(theme.palette[color].main, 0.1),
          zIndex: 0,
        }}
      />
      <CardContent sx={{ position: 'relative', zIndex: 1, p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight="600" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight="700" sx={{ mb: 1, color: 'text.primary' }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar
            variant="rounded"
            sx={{
              bgcolor: alpha(theme.palette[color].main, 0.15),
              color: `${color}.main`,
              width: 48,
              height: 48,
            }}
          >
            {icon}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );

  KpiCard.propTypes = {
    title: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    icon: PropTypes.node.isRequired,
    color: PropTypes.string.isRequired,
    subtitle: PropTypes.string,
  };

  // --- Charts Data Preparation ---
  const chartXLabels =
    dashboardData.charts && dashboardData.charts.length > 0
      ? dashboardData.charts.map((d) => d.date.split('-').slice(1).join('/'))
      : [];
  const revenueSeries =
    dashboardData.charts && dashboardData.charts.length > 0
      ? dashboardData.charts.map((d) => d.revenue)
      : [];

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'start', md: 'center' }}
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="h4" fontWeight="800" gutterBottom color="primary">
            لوحة المعلومات
          </Typography>
          <Typography variant="body1" color="text.secondary">
            مرحباً بك، إليك نظرة عامة على أداء النظام اليوم
          </Typography>
        </Box>
        <Stack
          direction="row"
          spacing={1}
          bgcolor="background.paper"
          p={0.5}
          borderRadius={3}
          border={1}
          borderColor="divider"
        >
          {['7d', '30d', '90d'].map((r) => (
            <Button
              key={r}
              variant={range === r ? 'contained' : 'text'}
              color="primary"
              size="small"
              onClick={() => setRange(r)}
              sx={{ borderRadius: 2, minWidth: 60 }}
            >
              {r === '7d' ? 'أسبوع' : r === '30d' ? 'شهر' : '3 أشهر'}
            </Button>
          ))}
          <IconButton onClick={loadDashboardData} disabled={isLoading} size="small" sx={{ ml: 1 }}>
            <RefreshIcon />
          </IconButton>
        </Stack>
      </Stack>

      {/* Grid use with size prop for MUI Grid v2 */}
      <Grid container spacing={3}>
        {/* KPI Cards */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="إجمالي الإيرادات"
            value={
              isLoading ? '...' : currencyFormatter.format(dashboardData.overview.totalRevenue)
            }
            icon={<MoneyIcon fontSize="large" />}
            color="success"
            subtitle="خلال الفترة المحددة"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="الطلبات"
            value={isLoading ? '...' : dashboardData.overview.totalOrders}
            icon={<ShoppingCartIcon fontSize="large" />}
            color="primary"
            subtitle={`${dashboardData.overview.pendingOrders} قيد الانتظار`}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="المنتجات"
            value={isLoading ? '...' : dashboardData.overview.totalProducts}
            icon={<InventoryIcon fontSize="large" />}
            color="warning"
            subtitle={`${dashboardData.overview.lowStockItems} منخفض المخزون`}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="العملاء"
            value={isLoading ? '...' : dashboardData.overview.totalCustomers}
            icon={<PeopleIcon fontSize="large" />}
            color="info"
            subtitle="مسجل في النظام"
          />
        </Grid>

        {/* Charts Section */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%', boxShadow: theme.shadows[2] }}>
            <Typography variant="h6" fontWeight="700" gutterBottom>
              أداء المبيعات
            </Typography>
            <Box sx={{ width: '100%', height: 350 }}>
              {isLoading ? (
                <Stack alignItems="center" justifyContent="center" height="100%">
                  <CircularProgress />
                </Stack>
              ) : chartXLabels.length > 0 ? (
                <LineChart
                  xAxis={[
                    {
                      data: chartXLabels,
                      scaleType: 'point',
                      tickLabelStyle: { fontFamily: 'inherit' },
                    },
                  ]}
                  series={[
                    {
                      data: revenueSeries,
                      area: true,
                      color: theme.palette.success.main,
                      showMark: false,
                      label: 'الإيرادات',
                      valueFormatter: (v) => currencyFormatter.format(v),
                    },
                  ]}
                  height={350}
                  margin={{ left: 70, right: 20, top: 20, bottom: 30 }}
                  sx={{
                    '.MuiLineElement-root': { strokeWidth: 3 },
                    '.MuiAreaElement-root': { fill: `url(#revenueGradient)` },
                  }}
                >
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.success.main} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={theme.palette.success.main} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                </LineChart>
              ) : (
                <Stack alignItems="center" justifyContent="center" height="100%">
                  <Typography color="text.secondary">لا توجد بيانات كافية للرسم البياني</Typography>
                </Stack>
              )}
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%', boxShadow: theme.shadows[2] }}>
            <Typography variant="h6" fontWeight="700" gutterBottom>
              أعلى المنتجات مبيعاً
            </Typography>
            <List sx={{ mt: 2 }}>
              {isLoading ? (
                <CircularProgress size={24} sx={{ mx: 'auto', display: 'block' }} />
              ) : dashboardData.topProducts?.length > 0 ? (
                dashboardData.topProducts.map((product, idx) => (
                  <ListItem
                    key={idx}
                    disableGutters
                    sx={{ py: 1.5, borderBottom: idx < 4 ? '1px dashed #eee' : 'none' }}
                  >
                    <ListItemAvatar>
                      <Avatar
                        variant="rounded"
                        sx={{ bgcolor: 'primary.50', color: 'primary.main' }}
                      >
                        {idx + 1}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={product.name}
                      primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }}
                      secondary={`${product.sold} مبيعة`}
                    />
                    <Typography fontWeight="700" variant="body2" color="success.main">
                      {currencyFormatter.format(product.revenue)}
                    </Typography>
                  </ListItem>
                ))
              ) : (
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  لا توجد بيانات كافية
                </Typography>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Recent Orders and Alerts */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ borderRadius: 4, boxShadow: theme.shadows[2] }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="700">
                  الطلبات الحديثة
                </Typography>
                <Button
                  endIcon={<ArrowForwardIcon sx={{ transform: 'rotate(180deg)' }} />}
                  onClick={() => navigate('/system/orders/list')}
                >
                  عرض الكل
                </Button>
              </Stack>

              {isLoading ? (
                <CircularProgress size={24} sx={{ display: 'block', mx: 'auto', my: 4 }} />
              ) : dashboardData.recentOrders?.length > 0 ? (
                <Stack spacing={2}>
                  {dashboardData.recentOrders.map((order) => (
                    <Paper
                      key={order.id}
                      elevation={0}
                      sx={{
                        p: 2,
                        bgcolor: 'background.default',
                        borderRadius: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'background 0.2s',
                        '&:hover': { bgcolor: 'action.hover', cursor: 'pointer' },
                      }}
                      onClick={() => navigate(`/system/orders/${order.id.replace('#', '')}`)}
                    >
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <ShippingIcon sx={{ color: '#fff' }} />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight="700">
                            {order.customer}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {order.id} • {order.date}
                          </Typography>
                        </Box>
                      </Stack>
                      <Box textAlign="right">
                        <Typography variant="subtitle2" fontWeight="700">
                          {currencyFormatter.format(order.amount)}
                        </Typography>
                        <Chip
                          label={order.status}
                          size="small"
                          color={
                            order.status === 'تم التسليم'
                              ? 'success'
                              : order.status === 'معلقة'
                              ? 'warning'
                              : 'default'
                          }
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      </Box>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Typography align="center" color="text.secondary" py={4}>
                  لا توجد طلبات حديثة
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            sx={{
              p: 3,
              borderRadius: 4,
              height: '100%',
              boxShadow: theme.shadows[2],
              bgcolor: 'warning.50',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1} mb={2}>
              <WarningIcon color="warning" />
              <Typography variant="h6" fontWeight="700" color="warning.dark">
                تنبيهات النظام
              </Typography>
            </Stack>

            {isLoading ? (
              <CircularProgress size={20} color="warning" />
            ) : dashboardData.alerts?.length > 0 ? (
              <Stack spacing={2}>
                {dashboardData.alerts.map((alert, idx) => (
                  <Card key={idx} sx={{ borderRadius: 3, borderColor: 'warning.200', border: 1 }}>
                    <CardContent sx={{ p: 2, '&:last-child': { p: 2 } }}>
                      <Typography variant="subtitle2" fontWeight="700" gutterBottom>
                        {alert.message}
                      </Typography>
                      <Button
                        size="small"
                        color="warning"
                        variant="outlined"
                        onClick={() => alert.link && navigate(alert.link)}
                        fullWidth
                      >
                        {alert.action}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            ) : (
              <Typography variant="body2" color="warning.dark">
                ممتاز! لا توجد تنبيهات حالياً. النظام يعمل بشكل مثالي.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SystemDashboard;
