import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar } from '@mui/material';
import { IconArrowDownRight } from '@tabler/icons-react';
import { useSubStore } from '../../../../context/SubStoreContext.jsx';

import DashboardCard from '../../../shared/DashboardCard.jsx';

const Customers = () => {
  const { selectedStore } = useSubStore();

  const customersChartData = useMemo(() => {
    if (!selectedStore) {
      return {
        series: [0, 0, 0, 0, 0, 0],
        total: '0',
      };
    }

    const total = selectedStore.totalCustomers || 0;
    const newCustomers = selectedStore.newCustomersLastMonth || 0;
    const growth = newCustomers > 0 ? ((newCustomers / total) * 100).toFixed(1) : 0;

    // Generate chart series data
    const series = Array.from({ length: 6 }, () => Math.random() * 30 + 10);

    return {
      series,
      total: total.toLocaleString('ar-SA'),
      growth: `+${growth}%`,
    };
  }, [selectedStore]);
  // chart color
  const theme = useTheme();
  const secondary = '#9C27B0'; // Purple
  const secondarylight = '#CE93D8'; // Light Purple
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
      data: customersChartData.series,
    },
  ];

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
        <Typography variant="h4">{customersChartData.total}</Typography>
        <Stack direction="row" spacing={1} mt={1} alignItems="center">
          <Avatar sx={{ bgcolor: errorlight, width: 24, height: 24 }}>
            <IconArrowDownRight width={18} color="#9C27B0" />
          </Avatar>
          <Typography variant="subtitle2" fontWeight="600">
            {customersChartData.growth}
          </Typography>
        </Stack>
      </>
    </DashboardCard>
  );
};

export default Customers;
