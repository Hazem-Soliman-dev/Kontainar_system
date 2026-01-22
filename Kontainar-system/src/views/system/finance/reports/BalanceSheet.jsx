import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Paper, Divider, Stack } from '@mui/material';
import ParentCard from '../../../../components/shared/ParentCard';
import Breadcrumb from '../../../../layouts/system/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../../../components/container/PageContainer';
import { apiRequest } from '../../../../api/system/finance';

const BalanceSheet = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await apiRequest('/v1/system/finance/reports/balance-sheet');
      if (response.success) {
        setData(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch balance sheet:', error);
    } finally {
      setLoading(false);
    }
  };

  const BCrumb = [
    { to: '/system/finance', title: 'الدفاتر والسجلات' },
    { title: 'الميزانية العمومية' },
  ];

  const StatCard = ({ title, amount, color }) => (
    <Paper variant="outlined" sx={{ p: 3, textAlign: 'center', borderColor: color, borderTop: 4 }}>
      <Typography variant="h6" color="textSecondary" gutterBottom>
        {title}
      </Typography>
      <Typography variant="h4" fontWeight="bold">
        {amount?.toLocaleString() || 0}
      </Typography>
    </Paper>
  );

  return (
    <PageContainer title="الميزانية العمومية" description="عرض الأصول والخصوم وحقوق الملكية">
      <Breadcrumb title="الميزانية العمومية" items={BCrumb} />
      <ParentCard title="المركز المالي">
        {loading ? (
          <Typography align="center">جاري التحميل...</Typography>
        ) : (
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <StatCard title="إجمالي الأصول" amount={data?.assets} color="primary.main" />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <StatCard
                title="إجمالي الخصوم وحقوق الملكية"
                amount={data?.total_liabilities_equity}
                color="success.main"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h5" gutterBottom>
                التفاصيل
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                  الخصوم (Liabilities)
                </Typography>
                <Typography variant="h6" color="error.main">
                  {data?.liabilities?.toLocaleString()}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                  حقوق الملكية (Equity)
                </Typography>
                <Typography variant="h6" color="primary.main">
                  {data?.equity?.toLocaleString()}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                  صافي الدخل (تقريبي)
                </Typography>
                <Typography variant="h6" color="success.main">
                  {data?.net_income?.toLocaleString()}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        )}
      </ParentCard>
    </PageContainer>
  );
};

export default BalanceSheet;
