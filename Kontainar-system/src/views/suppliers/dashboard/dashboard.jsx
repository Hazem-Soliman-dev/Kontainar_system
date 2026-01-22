import React from 'react';
import { Box, Grid, Typography, Paper, Chip, Avatar, Stack, Divider, Button } from '@mui/material';
import {
  Business as BusinessIcon,
  Person as PersonIcon,
  Star as StarIcon,
  ShoppingCart as OrdersIcon,
  Inventory as ProductsIcon,
  Analytics as AnalyticsIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useSupplier } from '../../../context/SupplierContext.jsx';

// Using Supplier specific dashboard components
import TopCards from '../../../components/platform/suppliers/dashboards/TopCards.jsx';
import RevenueUpdates from '../../../components/platform/suppliers/dashboards/RevenueUpdates.jsx';
import YearlyBreakup from '../../../components/platform/suppliers/dashboards/YearlyBreakup.jsx';
import MonthlyEarnings from '../../../components/platform/suppliers/dashboards/MonthlyEarnings.jsx';
import WeeklyStats from '../../../components/platform/suppliers/dashboards/WeeklyStats.jsx';
import SellingProducts from '../../../components/platform/suppliers/dashboards/SellingProducts.jsx';
import TopPerformers from '../../../components/platform/suppliers/dashboards/TopPerformers.jsx';
import Welcome from '../../../layouts/shared/welcome/Welcome.jsx';

const Modern = () => {
  const { selectedSupplier, loading, dashboardStats } = useSupplier();
  const navigate = useNavigate();
  const { supplierId } = useParams();

  if (loading) {
    return (
      <Box>
        <Typography>Loading supplier data...</Typography>
      </Box>
    );
  }

  if (!selectedSupplier) {
    return (
      <Box>
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" color="error">
            لم يتم اختيار مورد
          </Typography>
          <Typography variant="body2" color="text.secondary">
            الرجاء اختيار مورد من صفحة الموردين.
          </Typography>
        </Paper>
      </Box>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending':
        return 'warning';
      case 'suspended':
        return 'error';
      default:
        return 'default';
    }
  };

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
    <Box>
      {/* Supplier Header Info */}
      <Paper
        sx={{
          p: 4,
          mb: 3,
          borderRadius: 2,
          boxShadow: 1,
          background:
            'linear-gradient(135deg, rgba(46, 204, 113, 0.05) 0%, rgba(46, 204, 113, 0.02) 100%)',
        }}
      >
        <Stack direction="row-reverse" spacing={3} alignItems="flex-start">
          {/* Supplier Avatar */}
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: 'success.main',
              fontSize: '2rem',
              boxShadow: 2,
              border: '4px solid',
              borderColor: 'background.paper',
            }}
          >
            {selectedSupplier.logo ? (
              <img
                src={selectedSupplier.logo}
                alt={selectedSupplier.name}
                style={{ width: '100%', height: '100%' }}
              />
            ) : (
              <BusinessIcon />
            )}
          </Avatar>

          {/* Supplier Info */}
          <Box sx={{ flex: 1, textAlign: 'right' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5, color: 'text.primary' }}>
              {selectedSupplier.name}
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{
                mb: 2,
                fontWeight: 500,
              }}
            >
              {selectedSupplier.companyName}
            </Typography>
            <Stack direction="row-reverse" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <Chip
                label={getStatusLabel(selectedSupplier.status)}
                color={getStatusColor(selectedSupplier.status)}
                size="medium"
                sx={{ fontWeight: 600 }}
              />
              <Chip
                label={getSupplierTypeLabel(selectedSupplier.supplierType)}
                size="medium"
                variant="outlined"
                color="primary"
                sx={{ borderWidth: 1.5 }}
              />
              {selectedSupplier.tags?.map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  size="medium"
                  variant="outlined"
                  sx={{ borderWidth: 1.5 }}
                />
              ))}
            </Stack>
          </Box>

          {/* Contact Info */}
          <Divider orientation="vertical" flexItem sx={{ mx: 2 }} />

          <Box
            sx={{
              textAlign: 'right',
              minWidth: 250,
              p: 2,
              borderRadius: 2,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                mb: 1.5,
                justifyContent: 'flex-end',
              }}
            >
              <PersonIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontWeight: 600, textTransform: 'uppercase' }}
              >
                جهة الاتصال
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5, color: 'text.primary' }}>
              {selectedSupplier.contactPerson}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 0.5, wordBreak: 'break-word' }}
            >
              {selectedSupplier.email}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedSupplier.phone}
            </Typography>

            {/* Rating */}
            <Divider sx={{ my: 1.5 }} />
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                التقييم:
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <StarIcon sx={{ fontSize: 18, color: 'warning.main' }} />
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {selectedSupplier.rating || 'N/A'}
                </Typography>
              </Box>
            </Box>

            {/* On-Time Delivery */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 1,
                mt: 1,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                التسليم في الوقت:
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600, color: 'success.main' }}>
                {selectedSupplier.onTimeDelivery}%
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Paper>

      {/* Quick Actions */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, textAlign: 'right' }}>
          إجراءات سريعة
        </Typography>
        <Stack direction="row-reverse" spacing={2} flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            color="primary"
            startIcon={<OrdersIcon />}
            onClick={() => navigate(`/suppliers/${supplierId}/orders/new`)}
          >
            الطلبات الجديدة
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<AddIcon />}
            onClick={() => navigate(`/suppliers/${supplierId}/products/list`)}
          >
            إضافة منتج
          </Button>
          <Button
            variant="outlined"
            color="info"
            startIcon={<AnalyticsIcon />}
            onClick={() => navigate(`/suppliers/${supplierId}/analytics/sales`)}
          >
            التقارير والتحليلات
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<ProductsIcon />}
            onClick={() => navigate(`/suppliers/${supplierId}/products/list`)}
          >
            إدارة المنتجات
          </Button>
        </Stack>
      </Paper>

      <Grid container spacing={3}>
        {/* Top cards */}
        <Grid size={12}>
          <TopCards />
        </Grid>
        {/* Revenue + right column widgets */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <RevenueUpdates />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Grid spacing={3} container columns={{ xs: 12, sm: 6 }}>
            <Grid size={12}>
              <YearlyBreakup />
            </Grid>
            <Grid size={12}>
              <MonthlyEarnings />
            </Grid>
          </Grid>
        </Grid>
        {/* Additional analytics */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <WeeklyStats />
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <SellingProducts />
        </Grid>
        <Grid size={{ xs: 12, lg: 12 }}>
          <TopPerformers />
        </Grid>
      </Grid>

      {/* Welcome */}
      <Welcome />
    </Box>
  );
};

export default Modern;
