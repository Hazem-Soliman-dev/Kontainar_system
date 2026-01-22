import React from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  Stack,
  Paper,
  alpha,
  useTheme,
} from '@mui/material';
import {
  IconUser,
  IconMail,
  IconPhone,
  IconMapPin,
  IconCalendar,
  IconStar,
  IconPackage,
  IconCurrencyDollar,
  IconBuildingStore,
  IconCheck,
} from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';
import DashboardCard from '../../../components/shared/DashboardCard';
import { useSupplier } from '../../../context/SupplierContext.jsx';

const Profile = () => {
  const theme = useTheme();
  const { supplierId } = useParams();
  const { selectedSupplier, loading } = useSupplier();

  const BCrumb = [
    {
      to: `/suppliers/${supplierId}/dashboard`,
      title: 'الرئيسية',
    },
    {
      title: 'الملف الشخصي',
    },
  ];

  if (loading) {
    return (
      <PageContainer title="الملف الشخصي للمورد" description="معلومات وتفاصيل المورد">
        <Breadcrumb title="الملف الشخصي" items={BCrumb} />
        <Typography>جاري التحميل...</Typography>
      </PageContainer>
    );
  }

  if (!selectedSupplier) {
    return (
      <PageContainer title="الملف الشخصي للمورد" description="معلومات وتفاصيل المورد">
        <Breadcrumb title="الملف الشخصي" items={BCrumb} />
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" color="error">
            لم يتم العثور على المورد
          </Typography>
        </Paper>
      </PageContainer>
    );
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'pending':
        return 'قيد المراجعة';
      case 'suspended':
        return 'معلق';
      default:
        return status;
    }
  };

  const getSupplierTypeLabel = (type) => {
    switch (type) {
      case 'manufacturer':
        return 'مصنع';
      case 'wholesaler':
        return 'تاجر جملة';
      case 'distributor':
        return 'موزع';
      case 'importer':
        return 'مستورد';
      default:
        return type;
    }
  };

  return (
    <PageContainer title="الملف الشخصي للمورد" description="معلومات وتفاصيل المورد">
      <Breadcrumb title="الملف الشخصي" items={BCrumb} />

      <Grid container spacing={3}>
        {/* Profile Header Card */}
        <Grid size={12}>
          <Card>
            <CardContent>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center">
                <Avatar
                  sx={{
                    width: 120,
                    height: 120,
                    bgcolor: theme.palette.success.main,
                    fontSize: '3rem',
                  }}
                >
                  {selectedSupplier.logo ? (
                    <img
                      src={selectedSupplier.logo}
                      alt={selectedSupplier.name}
                      style={{ width: '100%', height: '100%' }}
                    />
                  ) : (
                    selectedSupplier.name.charAt(0)
                  )}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={2} alignItems="center" mb={2} flexWrap="wrap">
                    <Typography variant="h4" fontWeight={700}>
                      {selectedSupplier.name}
                    </Typography>
                    <Chip
                      label={getStatusLabel(selectedSupplier.status)}
                      color={
                        selectedSupplier.status === 'active'
                          ? 'success'
                          : selectedSupplier.status === 'pending'
                          ? 'warning'
                          : 'default'
                      }
                      size="small"
                    />
                    <Chip
                      label={getSupplierTypeLabel(selectedSupplier.supplierType)}
                      color="primary"
                      variant="outlined"
                      size="small"
                    />
                  </Stack>
                  <Typography variant="body1" color="text.secondary" mb={1}>
                    {selectedSupplier.category} - {selectedSupplier.companyName}
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <IconStar
                        size={18}
                        color={theme.palette.warning.main}
                        fill={theme.palette.warning.main}
                      />
                      <Typography variant="body2" fontWeight={600}>
                        {selectedSupplier.rating}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      •
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedSupplier.totalOrders} طلب
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      •
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      إجمالي القيمة: {selectedSupplier.totalValue.toLocaleString()} ريال
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Contact Information */}
        <Grid size={{ xs: 12, md: 6 }}>
          <DashboardCard title="معلومات الاتصال">
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: theme.palette.primary.main,
                    width: 40,
                    height: 40,
                  }}
                >
                  <IconMail size={20} />
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    البريد الإلكتروني
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedSupplier.email}
                  </Typography>
                </Box>
              </Stack>
              <Divider />
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    bgcolor: alpha(theme.palette.success.main, 0.1),
                    color: theme.palette.success.main,
                    width: 40,
                    height: 40,
                  }}
                >
                  <IconPhone size={20} />
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    رقم الهاتف
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedSupplier.phone}
                  </Typography>
                </Box>
              </Stack>
              <Divider />
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Avatar
                  sx={{
                    bgcolor: alpha(theme.palette.info.main, 0.1),
                    color: theme.palette.info.main,
                    width: 40,
                    height: 40,
                  }}
                >
                  <IconMapPin size={20} />
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    العنوان
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedSupplier.address}
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </DashboardCard>
        </Grid>

        {/* Company Details */}
        <Grid size={{ xs: 12, md: 6 }}>
          <DashboardCard title="معلومات الشركة">
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    bgcolor: alpha(theme.palette.warning.main, 0.1),
                    color: theme.palette.warning.main,
                    width: 40,
                    height: 40,
                  }}
                >
                  <IconCalendar size={20} />
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    تاريخ التسجيل
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedSupplier.createdAt}
                  </Typography>
                </Box>
              </Stack>
              <Divider />
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    bgcolor: alpha(theme.palette.secondary.main, 0.1),
                    color: theme.palette.secondary.main,
                    width: 40,
                    height: 40,
                  }}
                >
                  <IconBuildingStore size={20} />
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    التصنيف
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedSupplier.category}
                  </Typography>
                </Box>
              </Stack>
              <Divider />
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    bgcolor: alpha(theme.palette.error.main, 0.1),
                    color: theme.palette.error.main,
                    width: 40,
                    height: 40,
                  }}
                >
                  <IconPackage size={20} />
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    جهة الاتصال
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedSupplier.contactPerson}
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </DashboardCard>
        </Grid>

        {/* Statistics Summary */}
        <Grid size={12}>
          <DashboardCard title="ملخص الإحصائيات">
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                  }}
                >
                  <Stack direction="row" justifyContent="center" mb={1}>
                    <IconPackage size={32} color={theme.palette.primary.main} />
                  </Stack>
                  <Typography variant="h4" fontWeight={700} color="primary">
                    {selectedSupplier.products?.length || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    إجمالي المنتجات
                  </Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    bgcolor: alpha(theme.palette.success.main, 0.1),
                  }}
                >
                  <Stack direction="row" justifyContent="center" mb={1}>
                    <IconCheck size={32} color={theme.palette.success.main} />
                  </Stack>
                  <Typography variant="h4" fontWeight={700} color="success.main">
                    {selectedSupplier.totalOrders}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    إجمالي الطلبات
                  </Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    bgcolor: alpha(theme.palette.info.main, 0.1),
                  }}
                >
                  <Stack direction="row" justifyContent="center" mb={1}>
                    <IconCurrencyDollar size={32} color={theme.palette.info.main} />
                  </Stack>
                  <Typography variant="h4" fontWeight={700} color="info.main">
                    {selectedSupplier.totalValue.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    إجمالي القيمة (ريال)
                  </Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    bgcolor: alpha(theme.palette.warning.main, 0.1),
                  }}
                >
                  <Stack direction="row" justifyContent="center" mb={1}>
                    <IconStar
                      size={32}
                      color={theme.palette.warning.main}
                      fill={theme.palette.warning.main}
                    />
                  </Stack>
                  <Typography variant="h4" fontWeight={700} color="warning.main">
                    {selectedSupplier.rating}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    التقييم
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </DashboardCard>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default Profile;
