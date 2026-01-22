import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Box } from '@mui/system';
import { useSubStore } from '../../../../context/SubStoreContext.jsx';

import DashboardWidgetCard from '../../../shared/DashboardWidgetCard.jsx';

const EmployeeSalary = () => {
  const { selectedStore } = useSubStore();

  const performanceData = useMemo(() => {
    if (!selectedStore || !selectedStore.performance) {
      return {
        chartData: [0, 0, 0, 0, 0, 0],
        totalRevenue: '0',
        platformFees: '0',
      };
    }

    const last90Days = selectedStore.performance.last90Days;
    const revenue = last90Days.revenue || 0;
    const platformFees = revenue * 0.2;

    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('ar-SA', {
        style: 'currency',
        currency: selectedStore.settings?.currency || 'SAR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);
    };

    // Generate monthly data for last 6 months
    const monthlyData = Array.from({ length: 6 }, () => Math.random() * 30 + 10);

    return {
      chartData: monthlyData,
      totalRevenue: formatCurrency(revenue),
      platformFees: formatCurrency(platformFees),
    };
  }, [selectedStore]);
  // chart color
  const theme = useTheme();
  const primary = '#2196F3'; // Blue
  const primarylight = '#BBDEFB'; // Light Blue

  // chart
  const optionscolumnchart = {
    chart: {
      type: 'bar',
      fontFamily: "'Cairo', sans-serif;",
      foreColor: '#adb0bb',
      toolbar: {
        show: false,
      },
      height: 280,
    },
    colors: [primarylight, primarylight, primary, primarylight, primarylight, primarylight],
    plotOptions: {
      bar: {
        borderRadius: 4,
        startingShape: 'flat',
        endingShape: 'flat',
        columnWidth: '45%',
        distributed: true,
      },
    },
    dataLabels: {
      enabled: false,
    },
    legend: {
      show: false,
    },
    grid: {
      yaxis: {
        lines: {
          show: false,
        },
      },
    },
    xaxis: {
      categories: [['Apr'], ['May'], ['June'], ['July'], ['Aug'], ['Sept']],
      axisBorder: {
        show: false,
      },
    },
    yaxis: {
      labels: {
        show: false,
      },
    },
    tooltip: {
      theme: theme.palette.mode === 'dark' ? 'dark' : 'light',
    },
  };
  const seriescolumnchart = [
    {
      name: '',
      data: performanceData.chartData,
    },
  ];

  return (
    <DashboardWidgetCard
      title="تحليل أداء المتجر"
      subtitle="كل شهر"
      dataLabel1="إجمالي الإيرادات"
      dataItem1={performanceData.totalRevenue}
      dataLabel2="رسوم المنصة"
      dataItem2={performanceData.platformFees}
    >
      <>
        <Box>
          <Chart
            options={optionscolumnchart}
            series={seriescolumnchart}
            type="bar"
            height="280px"
          />
        </Box>
      </>
    </DashboardWidgetCard>
  );
};

export default EmployeeSalary;
