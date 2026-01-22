import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar, Box, CircularProgress } from '@mui/material';
import { IconArrowDownRight, IconArrowUpRight } from '@tabler/icons-react';

import DashboardCard from '../../../shared/DashboardCard.jsx';
import { useSupplier } from '../../../../context/SupplierContext.jsx';

const Customers = () => {
  const theme = useTheme();
  const { dashboardStats, loading } = useSupplier();
  
  const secondary = '#9C27B0'; // Purple
  const secondarylight = '#CE93D8'; // Light Purple
  const errorlight = '#FFCDD2'; // Light Red
  const successlight = '#C8E6C9'; // Light Green

  // Generate chart data from API stats
  const chartData = useMemo(() => {
    const stats = dashboardStats?.stats || {};
    const weeklyStats = dashboardStats?.weekly_stats || [];
    
    // Build series data from weekly stats or use defaults
    const seriesData = weeklyStats.length > 0
      ? weeklyStats.map(day => parseInt(day.orders) || 0)
      : [25, 66, 20, 40, 12, 58, 20];
    
    // Calculate total customers (estimate from orders if not provided)
    const totalCustomers = stats.total_customers || Math.round((stats.total_orders || 0) * 0.8);
    
    // Calculate growth (positive if last value is greater than first)
    const growth = seriesData.length > 1 
      ? ((seriesData[seriesData.length - 1] - seriesData[0]) / (seriesData[0] || 1) * 100).toFixed(1)
      : 12.5;
    
    return {
      series: seriesData,
      total: totalCustomers,
      growth: parseFloat(growth),
    };
  }, [dashboardStats]);

  // chart
  const optionscolumnchart = {
    chart: {
      type: 'area',
      fontFamily: "'Cairo', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: {
        show: false,
      },
      height: 80,
      sparkline: {
        enabled: true,
      },
      group: 'sparklines',
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    fill: {
      colors: [secondarylight],
      type: 'solid',
      opacity: 0.05,
    },
    markers: {
      size: 0,
    },
    tooltip: {
      theme: theme.palette.mode === 'dark' ? 'dark' : 'light',
      x: {
        show: false,
      },
    },
  };
  const seriescolumnchart = [
    {
      name: '',
      color: secondary,
      data: chartData.series,
    },
  ];

  if (loading) {
    return (
      <DashboardCard>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress size={30} />
        </Box>
      </DashboardCard>
    );
  }

  const isPositiveGrowth = chartData.growth >= 0;

  return (
    <DashboardCard
      footer={
        <>
          <Chart
            options={optionscolumnchart}
            series={seriescolumnchart}
            type="area"
            height="80px"
          />
        </>
      }
    >
      <>
        <Typography variant="subtitle2" color="textSecondary">
          Customer statistics
        </Typography>
        <Typography variant="h4">{chartData.total}</Typography>
        <Stack direction="row" spacing={1} mt={1} alignItems="center">
          <Avatar sx={{ bgcolor: isPositiveGrowth ? successlight : errorlight, width: 24, height: 24 }}>
            {isPositiveGrowth ? (
              <IconArrowUpRight width={18} color="#4CAF50" />
            ) : (
              <IconArrowDownRight width={18} color="#9C27B0" />
            )}
          </Avatar>
          <Typography variant="subtitle2" fontWeight="600">
            {isPositiveGrowth ? '+' : ''}{chartData.growth}%
          </Typography>
        </Stack>
      </>
    </DashboardCard>
  );
};

export default Customers;

