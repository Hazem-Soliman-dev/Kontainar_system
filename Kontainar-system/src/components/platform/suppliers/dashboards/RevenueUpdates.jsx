import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Grid } from '@mui/material';
import { MenuItem, Stack, Typography, Button, Avatar, Box, CircularProgress } from '@mui/material';
import { IconGridDots } from '@tabler/icons-react';
import DashboardCard from '../../../shared/DashboardCard.jsx';
import CustomSelect from '../../../../components/theme-elements/CustomSelect.jsx';
import { useNavigate, useParams } from 'react-router';
import { useSupplier } from '../../../../context/SupplierContext.jsx';

const RevenueUpdates = () => {
  const navigate = useNavigate();
  const { supplierId } = useParams();
  const { dashboardStats, loading } = useSupplier();
  const [month, setMonth] = React.useState('1');

  const handleChange = (event) => {
    setMonth(event.target.value);
  };

  const handleViewFullReport = () => {
    navigate(`/suppliers/${supplierId}/analytics/sales`);
  };

  // chart color
  const theme = useTheme();
  const primary = '#4CAF50'; // Green
  const secondary = '#FF9800'; // Orange

  // Generate chart data from API stats
  const chartData = useMemo(() => {
    const stats = dashboardStats?.stats || {};
    const weeklyStats = dashboardStats?.weekly_stats || [];
    
    // Build categories from weekly stats or use defaults
    const categories = weeklyStats.length > 0 
      ? weeklyStats.map(day => day.date?.substring(5) || '')
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Build series data from weekly stats or use demo data
    const revenueData = weeklyStats.length > 0
      ? weeklyStats.map(day => parseFloat(day.revenue) / 1000 || 0)
      : [2.5, 3.7, 3.2, 2.6, 1.4, 3.8, 2.9, 3.1, 1.5, 2.8, 3.3, 1.9];
    
    const feesData = weeklyStats.length > 0
      ? weeklyStats.map(day => -(parseFloat(day.revenue) * 0.1 / 1000) || 0)
      : [-2.8, -1.1, -2.5, -1.5, -1.2, -2.8, -1.9, -3.1, -2.5, -1.3, -2.3, -1.6];

    return {
      categories,
      series: [
        { name: 'Supplier Revenue', data: revenueData },
        { name: 'Platform Fees', data: feesData },
      ],
      totalRevenue: `${(stats.total_revenue / 1000 || 0).toFixed(0)}K ر.س`,
      supplierRevenue: `${((stats.total_revenue || 0) * 0.9 / 1000).toFixed(1)}K ر.س`,
      platformFees: `${((stats.total_revenue || 0) * 0.1 / 1000).toFixed(1)}K ر.س`,
    };
  }, [dashboardStats]);

  // chart
  const optionscolumnchart = {
    chart: {
      type: 'bar',
      fontFamily: "'Cairo', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: {
        show: true,
      },
      height: 370,
      stacked: true,
    },
    colors: [primary, secondary],
    plotOptions: {
      bar: {
        horizontal: false,
        barHeight: '60%',
        columnWidth: '20%',
        borderRadius: [6],
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'all',
      },
    },

    stroke: {
      show: false,
    },
    dataLabels: {
      enabled: false,
    },
    legend: {
      show: false,
    },
    grid: {
      borderColor: 'rgba(0,0,0,0.1)',
      strokeDashArray: 3,
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    yaxis: {
      min: -5,
      max: 5,
      tickAmount: 4,
    },
    xaxis: {
      categories: chartData.categories,
      axisBorder: {
        show: false,
      },
    },
    tooltip: {
      theme: theme.palette.mode === 'dark' ? 'dark' : 'light',
      fillSeriesColor: false,
    },
  };
  const seriescolumnchart = chartData.series;

  if (loading) {
    return (
      <DashboardCard title="تحديثات إيراداتي" subtitle="Overview of My Supply Performance">
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard
      title="تحديثات إيراداتي"
      subtitle="Overview of My Supply Performance"
      action={
        <CustomSelect
          labelId="month-dd"
          id="month-dd"
          value={month}
          size="small"
          onChange={handleChange}
        >
          <MenuItem value={1}>مارس 2025</MenuItem>
          <MenuItem value={2}>فبراير 2025</MenuItem>
          <MenuItem value={3}>يناير 2025</MenuItem>
        </CustomSelect>
      }
    >
      <Grid container spacing={3}>
        {/* column */}
        <Grid size={{ xs: 12, sm: 8 }}>
          <Box className="rounded-bars">
            <Chart
              options={optionscolumnchart}
              series={seriescolumnchart}
              type="bar"
              height="370px"
            />
          </Box>
        </Grid>
        {/* column */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Stack spacing={3} mt={3}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                width={40}
                height={40}
                bgcolor="#C8E6C9"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Typography color="#4CAF50" variant="h6" display="flex">
                  <IconGridDots width={21} />
                </Typography>
              </Box>
              <Box>
                <Typography variant="h3" fontWeight="700">
                  {chartData.totalRevenue}
                </Typography>
                <Typography variant="subtitle2" color="textSecondary">
                  إيرادات الموردين الكلية
                </Typography>
              </Box>
            </Stack>
          </Stack>
          <Stack spacing={3} my={5}>
            <Stack direction="row" spacing={2} alignItems="flex-start">
              <Avatar
                sx={{
                  width: 9,
                  height: 9,
                  bgcolor: '#4CAF50',
                  marginTop: '10px !important',
                  svg: { display: 'none' },
                }}
              ></Avatar>
              <Box>
                <Typography variant="subtitle1" color="textSecondary">
                  إيرادات الموردين
                </Typography>
                <Typography variant="h5">{chartData.supplierRevenue}</Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={2} alignItems="flex-start">
              <Avatar
                sx={{
                  width: 9,
                  mt: 1,
                  height: 9,
                  bgcolor: '#FF9800',
                  marginTop: '10px !important',
                  svg: { display: 'none' },
                }}
              ></Avatar>
              <Box>
                <Typography variant="subtitle1" color="textSecondary">
                  رسوم المنصة
                </Typography>
                <Typography variant="h5">{chartData.platformFees}</Typography>
              </Box>
            </Stack>
          </Stack>
          <Button color="primary" variant="contained" fullWidth onClick={handleViewFullReport}>
            عرض التقرير الكامل
          </Button>
        </Grid>
      </Grid>
    </DashboardCard>
  );
};

export default RevenueUpdates;

