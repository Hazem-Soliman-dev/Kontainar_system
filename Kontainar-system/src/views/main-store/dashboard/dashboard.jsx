import React from 'react';
import { Box, Grid } from '@mui/material';

// Using Main Store specific dashboard components
import TopCards from '../../../components/platform/main-store/dashboards/TopCards.jsx';
import RevenueUpdates from '../../../components/platform/main-store/dashboards/RevenueUpdates.jsx';
import YearlyBreakup from '../../../components/platform/main-store/dashboards/YearlyBreakup.jsx';
import MonthlyEarnings from '../../../components/platform/main-store/dashboards/MonthlyEarnings.jsx';
import SellingProducts from '../../../components/platform/main-store/dashboards/SellingProducts.jsx';
import WeeklyStats from '../../../components/platform/main-store/dashboards/WeeklyStats.jsx';
import TopPerformers from '../../../components/platform/main-store/dashboards/TopPerformers.jsx';
import Welcome from '../../../layouts/shared/welcome/Welcome.jsx';

const Modern = () => {
  return (
    <Box>
      <Grid container spacing={3}>
        {/* Welcome Section */}
        <Grid size={12}>
          <Welcome />
        </Grid>

        {/* Top Statistics Cards */}
        <Grid size={12}>
          <TopCards />
        </Grid>

        {/* Revenue Chart and Yearly Breakdown */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <RevenueUpdates />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Grid spacing={3} container>
            <Grid size={12}>
              <YearlyBreakup />
            </Grid>
            <Grid size={12}>
              <MonthlyEarnings />
            </Grid>
          </Grid>
        </Grid>

        {/* Selling Products and Weekly Stats */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <SellingProducts />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <WeeklyStats />
        </Grid>

        {/* Top Performers */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <TopPerformers />
        </Grid>
      </Grid>
    </Box>
  );
};

export default Modern;
