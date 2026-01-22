import React from 'react';
import { Box, Typography, Paper, Chip, Avatar, Stack, Divider, Button } from '@mui/material';
import { Grid } from '@mui/material';
import {
  Store as StoreIcon,
  Person as PersonIcon,
  ShoppingCart as OrdersIcon,
  Inventory as ProductsIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useSubStore } from '../../../context/SubStoreContext.jsx';

// Using Sub Store specific dashboard components
import TopCards from '../../../components/platform/sub-stores/dashboards/TopCards.jsx';
import RevenueUpdates from '../../../components/platform/sub-stores/dashboards/RevenueUpdates.jsx';
import YearlyBreakup from '../../../components/platform/sub-stores/dashboards/YearlyBreakup.jsx';
import MonthlyEarnings from '../../../components/platform/sub-stores/dashboards/MonthlyEarnings.jsx';
import EmployeeSalary from '../../../components/platform/sub-stores/dashboards/EmployeeSalary.jsx';
import Customers from '../../../components/platform/sub-stores/dashboards/Customers.jsx';
import Projects from '../../../components/platform/sub-stores/dashboards/Projects.jsx';
import Social from '../../../components/platform/sub-stores/dashboards/Social.jsx';
import SellingProducts from '../../../components/platform/sub-stores/dashboards/SellingProducts.jsx';
import WeeklyStats from '../../../components/platform/sub-stores/dashboards/WeeklyStats.jsx';
import TopPerformers from '../../../components/platform/sub-stores/dashboards/TopPerformers.jsx';
import Welcome from '../../../layouts/shared/welcome/Welcome.jsx';

const Modern = () => {
  const { selectedStore, loading } = useSubStore();
  const navigate = useNavigate();
  const { storeId } = useParams();

  if (loading) {
    return (
      <Box>
        <Typography>Loading store data...</Typography>
      </Box>
    );
  }

  if (!selectedStore) {
    return (
      <Box>
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" color="error">
            No store selected
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please select a store from the sub-stores page.
          </Typography>
        </Paper>
      </Box>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'paused':
        return 'warning';
      case 'draft':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'paused':
        return 'متوقف';
      case 'draft':
        return 'مسودة';
      default:
        return status;
    }
  };

  return (
    <Box>
      {/* Store Header Info */}
      <Paper
        sx={{
          p: 4,
          mb: 3,
          borderRadius: 2,
          boxShadow: 1,
          background:
            'linear-gradient(135deg, rgba(118, 62, 189, 0.05) 0%, rgba(118, 62, 189, 0.02) 100%)',
        }}
      >
        <Stack direction="row-reverse" spacing={3} alignItems="flex-start">
          {/* Store Avatar */}
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: 'primary.main',
              fontSize: '2rem',
              boxShadow: 2,
              border: '4px solid',
              borderColor: 'background.paper',
            }}
          >
            {selectedStore.logo ? (
              <img
                src={selectedStore.logo}
                alt={selectedStore.name}
                style={{ width: '100%', height: '100%' }}
              />
            ) : (
              <StoreIcon />
            )}
          </Avatar>

          {/* Store Info */}
          <Box sx={{ flex: 1, textAlign: 'right' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
              {selectedStore.name}
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 0.5,
              }}
            >
              {selectedStore.domain}
            </Typography>
            <Stack direction="row-reverse" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <Chip
                label={getStatusLabel(selectedStore.status)}
                color={getStatusColor(selectedStore.status)}
                size="medium"
                sx={{ fontWeight: 600 }}
              />
              {selectedStore.tags?.map((tag, index) => (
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

          {/* Owner Info */}
          <Divider orientation="vertical" flexItem sx={{ mx: 2 }} />

          <Box
            sx={{
              textAlign: 'right',
              minWidth: 200,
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
                المالك
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5, color: 'text.primary' }}>
              {selectedStore.ownerName}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-word' }}>
              {selectedStore.ownerEmail}
            </Typography>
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
            onClick={() => navigate(`/sub-stores/${storeId}/orders/list`)}
          >
            عرض الطلبات
          </Button>
          <Button
            variant="outlined"
            color="info"
            startIcon={<ProductsIcon />}
            onClick={() => navigate(`/sub-stores/${storeId}/products`)}
          >
            المنتجات المتاحة
          </Button>
          <Button
            variant="outlined"
            color="success"
            startIcon={<AnalyticsIcon />}
            onClick={() => navigate(`/sub-stores/${storeId}/analytics/sales`)}
          >
            تقارير المبيعات
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<SettingsIcon />}
            onClick={() => navigate(`/sub-stores/${storeId}/settings`)}
          >
            إعدادات المتجر
          </Button>
        </Stack>
      </Paper>

      <Grid container spacing={3}>
        {/* column */}
        <Grid size={12}>
          <TopCards />
        </Grid>
        {/* column */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <RevenueUpdates />
        </Grid>
        {/* column */}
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
        {/* column */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <EmployeeSalary />
        </Grid>
        {/* column */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Grid spacing={3} container columns={{ xs: 12, sm: 6 }}>
            <Grid size={{ xs: 12, md: 6, lg: 'grow' }}>
              <Customers />
            </Grid>
            <Grid size={{ xs: 12, md: 6, lg: 'grow' }}>
              <Projects />
            </Grid>
            <Grid size={12}>
              <Social />
            </Grid>
          </Grid>
        </Grid>
        {/* column */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <SellingProducts />
        </Grid>
        {/* column */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <WeeklyStats />
        </Grid>
        {/* column */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <TopPerformers />
        </Grid>
      </Grid>
      {/* column */}
      <Welcome />
    </Box>
  );
};

export default Modern;
