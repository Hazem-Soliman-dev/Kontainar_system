import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  Stack,
  Avatar,
  Chip,
  LinearProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Store as StoreIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Language as LanguageIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';
import * as subStoreApi from '../../../services/subStoreApi';

const StoreDetails = () => {
  const { storeId } = useParams();
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
  });

  const BCrumb = [
    {
      to: `/sub-stores/${storeId}/dashboard`,
      title: 'الرئيسية',
    },
    {
      title: 'تفاصيل المتجر',
    },
  ];

  // تحميل تفاصيل المتجر من API
  useEffect(() => {
    const loadStoreDetails = async () => {
      try {
        setLoading(true);
        
        // Fetch store info from API
        const storeData = await subStoreApi.getStoreInfo(storeId);
        if (storeData.success || storeData.data) {
          const storeInfo = storeData.data || storeData;
          setStore({
            id: storeInfo.id,
            name: storeInfo.name,
            nameEn: storeInfo.name_en,
            code: storeInfo.code,
            status: storeInfo.status,
            description: storeInfo.description,
            descriptionEn: storeInfo.description_en,
            createdAt: storeInfo.created_at,
            trader: storeInfo.trader,
          });
        }

        // Fetch dashboard stats from API
        const statsData = await subStoreApi.getDashboardStats(storeId);
        if (statsData.success && statsData.data?.stats) {
          const apiStats = statsData.data.stats;
          setStats({
            totalProducts: apiStats.total_products || 0,
            totalOrders: apiStats.total_orders || 0,
            totalRevenue: apiStats.total_revenue || 0,
            totalCustomers: apiStats.total_customers || 0,
          });
        }

        setLoading(false);
      } catch (error) {
        console.error('Error loading store details:', error);
        setSnackbar({
          open: true,
          message: 'حدث خطأ أثناء تحميل تفاصيل المتجر',
          severity: 'error',
        });
        setLoading(false);
      }
    };

    if (storeId) {
      loadStoreDetails();
    }
  }, [storeId]);

  if (loading) {
    return (
      <PageContainer title="تفاصيل المتجر" description="عرض تفاصيل المتجر والإحصائيات">
        <Breadcrumb title="تفاصيل المتجر" items={BCrumb} />
        <Box sx={{ p: 3 }}>
          <LinearProgress />
        </Box>
      </PageContainer>
    );
  }

  if (!store) {
    return (
      <PageContainer title="تفاصيل المتجر" description="عرض تفاصيل المتجر والإحصائيات">
        <Breadcrumb title="تفاصيل المتجر" items={BCrumb} />
        <Box sx={{ p: 3 }}>
          <Alert severity="error">المتجر غير موجود</Alert>
        </Box>
      </PageContainer>
    );
  }

  return (
    <PageContainer title="تفاصيل المتجر" description="عرض تفاصيل المتجر والإحصائيات">
      <Breadcrumb title="تفاصيل المتجر" items={BCrumb} />

      <Box sx={{ p: 3 }}>
        {/* Store Info Card */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack direction="row" spacing={3} alignItems="center" sx={{ mb: 3 }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: theme.palette.primary.main,
                  fontSize: '2rem',
                }}
              >
                <StoreIcon sx={{ fontSize: 40 }} />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h4" gutterBottom>
                  {store.name}
                </Typography>
                {store.nameEn && (
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    {store.nameEn}
                  </Typography>
                )}
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  <Chip
                    label={store.status === 'active' ? 'نشط' : 'غير نشط'}
                    color={store.status === 'active' ? 'success' : 'default'}
                    icon={store.status === 'active' ? <CheckCircleIcon /> : <CancelIcon />}
                    size="small"
                  />
                  {store.code && (
                    <Chip label={`كود: ${store.code}`} variant="outlined" size="small" />
                  )}
                </Stack>
              </Box>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Grid container spacing={3}>
              {store.description && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom>
                    الوصف
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {store.description}
                  </Typography>
                  {store.descriptionEn && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {store.descriptionEn}
                    </Typography>
                  )}
                </Grid>
              )}

              {store.createdAt && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CalendarIcon color="action" />
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        تاريخ الإنشاء
                      </Typography>
                      <Typography variant="body1">
                        {new Date(store.createdAt).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>

        {/* Statistics Cards */}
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
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 8,
                },
              }}
            >
              <CardContent>
                <Avatar
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    width: 56,
                    height: 56,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <StoreIcon />
                </Avatar>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                  {stats.totalProducts.toLocaleString('en-US')}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  المنتجات المنشورة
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
                border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 8,
                },
              }}
            >
              <CardContent>
                <Avatar
                  sx={{
                    bgcolor: theme.palette.success.main,
                    width: 56,
                    height: 56,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <StoreIcon />
                </Avatar>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main', mb: 1 }}>
                  {stats.totalOrders.toLocaleString('en-US')}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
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
                  0.1,
                )} 0%, ${alpha(theme.palette.warning.main, 0.05)} 100%)`,
                border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 8,
                },
              }}
            >
              <CardContent>
                <Avatar
                  sx={{
                    bgcolor: theme.palette.warning.main,
                    width: 56,
                    height: 56,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <MoneyIcon />
                </Avatar>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'warning.main', mb: 1 }}>
                  {stats.totalRevenue.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  ر.س
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  إجمالي الإيرادات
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
                  0.1,
                )} 0%, ${alpha(theme.palette.info.main, 0.05)} 100%)`,
                border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 8,
                },
              }}
            >
              <CardContent>
                <Avatar
                  sx={{
                    bgcolor: theme.palette.info.main,
                    width: 56,
                    height: 56,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <StoreIcon />
                </Avatar>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'info.main', mb: 1 }}>
                  {stats.totalCustomers.toLocaleString('en-US')}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                  إجمالي العملاء
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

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
      </Box>
    </PageContainer>
  );
};

export default StoreDetails;

