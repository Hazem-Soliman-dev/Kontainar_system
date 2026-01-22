import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar, Fab, Tooltip } from '@mui/material';
import { IconArrowDownRight, IconCurrencyDollar } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { useSubStore } from '../../../../context/SubStoreContext.jsx';

import DashboardCard from '../../../shared/DashboardCard.jsx';

const MonthlyEarnings = () => {
  const navigate = useNavigate();
  const { selectedStore } = useSubStore();

  const handleViewFinancials = () => {
    if (selectedStore) {
      navigate(`/sub-stores/${selectedStore.id}/analytics/sales`);
    } else {
      navigate('/sub-stores/analytics/sales');
    }
  };

  const monthlyEarningsData = useMemo(() => {
    if (!selectedStore) {
      return {
        chartData: [0, 0, 0, 0, 0, 0, 0],
        total: '0',
        percentage: '0%',
      };
    }

    const revenue = selectedStore.monthlyRevenue || 0;
    const lastMonth = revenue * 0.85; // Estimate last month
    const percentage = ((revenue - lastMonth) / lastMonth) * 100;

    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('ar-SA', {
        style: 'currency',
        currency: selectedStore.settings?.currency || 'SAR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    };

    // Generate weekly data for chart
    const weeklyData = Array.from({ length: 7 }, () => Math.random() * 50 + 10);

    return {
      chartData: weeklyData,
      total: formatCurrency(revenue),
      percentage: percentage >= 0 ? `+${percentage.toFixed(1)}%` : `${percentage.toFixed(1)}%`,
    };
  }, [selectedStore]);

  // chart color
  const theme = useTheme();
  const secondary = '#FF9800'; // Orange
  const secondarylight = '#FFB74D'; // Light Orange
  const errorlight = '#FFCDD2'; // Light Red

  // chart
  const optionscolumnchart = {
    chart: {
      type: 'area',
      fontFamily: "'Cairo', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: {
        show: false,
      },
      height: 60,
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
      data: monthlyEarningsData.chartData,
    },
  ];

  return (
    <DashboardCard
      title="أرباحي الشهرية"
      action={
        <Tooltip title="عرض التفاصيل المالية" arrow>
          <Fab color="secondary" size="medium" onClick={handleViewFinancials}>
            <IconCurrencyDollar width={24} />
          </Fab>
        </Tooltip>
      }
      footer={
        <Chart options={optionscolumnchart} series={seriescolumnchart} type="area" height="60px" />
      }
    >
      <>
        <Typography variant="h3" fontWeight="700" mt="-20px">
          {monthlyEarningsData.total}
        </Typography>
        <Stack direction="row" spacing={1} my={1} alignItems="center">
          <Avatar sx={{ bgcolor: errorlight, width: 27, height: 27 }}>
            <IconArrowDownRight width={20} color="#FF9800" />
          </Avatar>
          <Typography variant="subtitle2" fontWeight="600">
            {monthlyEarningsData.percentage}
          </Typography>
          <Typography variant="subtitle2" color="textSecondary">
            this month
          </Typography>
        </Stack>
      </>
    </DashboardCard>
  );
};

export default MonthlyEarnings;
