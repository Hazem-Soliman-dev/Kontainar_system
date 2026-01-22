import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar, Box, CircularProgress } from '@mui/material';
import DashboardCard from '../../../shared/DashboardCard.jsx';
import { IconGridDots } from '@tabler/icons-react';
import { useSupplier } from '../../../../context/SupplierContext.jsx';

const WeeklyStats = () => {
    
  const theme = useTheme();
  const { dashboardStats, loading } = useSupplier();
  
  // chart colors
  const primary = '#4CAF50'; // Green
  const primarylight = '#C8E6C9'; // Light Green
  const error = '#F44336'; // Red
  const errorlight = '#FFCDD2'; // Light Red
  const secondary = '#FF9800'; // Orange
  const secondarylight = '#FFE0B2'; // Light Orange

  // Generate chart data from dashboardStats
  const chartData = useMemo(() => {
    if (dashboardStats?.weekly_stats) {
      return dashboardStats.weekly_stats.map(day => parseFloat(day.revenue) || 0);
    }
    // Default data if no stats available
    return [25, 66, 41, 89, 63, 25, 44];
  }, [dashboardStats]);

  // Generate stats from dashboardStats
  const stats = useMemo(() => {
    const apiStats = dashboardStats?.stats || {};
    return [
      {
        title: 'المنتجات',
        subtitle: 'إجمالي المنتجات المسجلة',
        percent: apiStats.total_products || 0,
        color: primary,
        lightcolor: primarylight,
        icon: <IconGridDots width={18} />,
      },
      {
        title: 'الطلبات',
        subtitle: 'طلبات هذا الأسبوع',
        percent: apiStats.total_orders || 0,
        color: secondary,
        lightcolor: secondarylight,
        icon: <IconGridDots width={18} />,
      },
      {
        title: 'الإيرادات',
        subtitle: 'إجمالي الإيرادات',
        percent: `${((apiStats.total_revenue || 0) / 1000).toFixed(1)}K`,
        color: error,
        lightcolor: errorlight,
        icon: <IconGridDots width={18} />,
      },
    ];
  }, [dashboardStats, primary, primarylight, secondary, secondarylight, error, errorlight]);

  // chart options
  const optionscolumnchart = {
    chart: {
      type: 'area',
      fontFamily: "'Cairo', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: {
        show: false,
      },
      height: 130,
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
      type: 'gradient',
      gradient: {
        shadeIntensity: 0,
        inverseColors: false,
        opacityFrom: 0.45,
        opacityTo: 0,
        stops: [20, 180],
      },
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
      name: 'Weekly Stats',
      color: primary,
      data: chartData,
    },
  ];

  if (loading) {
    return (
      <DashboardCard title="إحصائياتي الأسبوعية" subtitle="متوسط أداء التوريد">
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard title="إحصائياتي الأسبوعية" subtitle="متوسط أداء التوريد">
      <>
        <Stack mt={4}>
          <Chart
            options={optionscolumnchart}
            series={seriescolumnchart}
            type="area"
            height="130px"
          />
        </Stack>
        <Stack spacing={3} mt={3}>
          {stats.map((stat, i) => (
            <Stack
              direction="row"
              spacing={2}
              justifyContent="space-between"
              alignItems="center"
              key={i}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar
                  variant="rounded"
                  sx={{ bgcolor: stat.lightcolor, color: stat.color, width: 40, height: 40 }}
                >
                  {stat.icon}
                </Avatar>
                <Box>
                  <Typography variant="h6" mb="4px">
                    {stat.title}
                  </Typography>
                  <Typography variant="subtitle2" color="textSecondary">
                    {stat.subtitle}
                  </Typography>
                </Box>
              </Stack>
              <Avatar
                sx={{
                  bgcolor: stat.lightcolor,
                  color: stat.color,
                  width: 42,
                  height: 24,
                  borderRadius: '4px',
                }}
              >
                <Typography variant="subtitle2" fontWeight="600">
                  +{stat.percent}
                </Typography>
              </Avatar>
            </Stack>
          ))}
        </Stack>
      </>
    </DashboardCard>
  );
};

export default WeeklyStats;

