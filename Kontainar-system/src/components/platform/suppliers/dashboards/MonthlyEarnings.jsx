import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@mui/material/styles';
import { Stack, Typography, Avatar, Fab, Tooltip } from '@mui/material';
import { IconArrowDownRight, IconCurrencyDollar } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router';
import { useSupplier } from '../../../../context/SupplierContext.jsx';

import DashboardCard from '../../../shared/DashboardCard.jsx';

const MonthlyEarnings = () => {
    const navigate = useNavigate();
    const { supplierId } = useParams();
    const { selectedSupplier } = useSupplier();

    const handleViewFinancials = () => {
        navigate(`/suppliers/${supplierId}/analytics/sales`);
    };

    const monthlyEarningsData = useMemo(() => {
        if (!selectedSupplier || !selectedSupplier.performance) {
            return {
                chartData: [0, 0, 0, 0, 0, 0, 0],
                total: '0',
                percentage: '0%',
            };
        }

        const monthlyRevenue = selectedSupplier.performance.last30Days.value || 0;
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('ar-SA', {
                style: 'currency',
                currency: 'SAR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }).format(amount);
        };

        // Generate sample chart data based on monthly revenue
        const baseValue = monthlyRevenue / 30;
        const chartData = Array.from({ length: 30 }, (_, i) => 
            Math.round(baseValue * (0.8 + Math.random() * 0.4))
        );

        return {
            chartData: chartData,
            total: formatCurrency(monthlyRevenue),
            percentage: '+12%',
        };
    }, [selectedSupplier]);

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
            }
        },
    };
    const seriescolumnchart = [
        {
            name: '',
            color: secondary,
            data: monthlyEarningsData.chartData,
        },
    ];

    if (!selectedSupplier) {
        return null;
    }

    return (
        <DashboardCard
            title="إيراداتي الشهرية"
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
                        هذا الشهر
                    </Typography>
                </Stack>
            </>
        </DashboardCard>
    );
};

export default MonthlyEarnings;
