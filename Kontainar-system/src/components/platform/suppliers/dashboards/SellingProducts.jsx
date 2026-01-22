import React, { useMemo } from 'react';
import { Box, CardContent, Chip, Paper, Stack, Typography, LinearProgress, CircularProgress } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SavingsImg from '../../../../assets/images/backgrounds/piggy.png';
import { useSupplier } from '../../../../context/SupplierContext.jsx';

const SellingProducts = () => {
  const theme = useTheme();
  const { dashboardStats, loading } = useSupplier();
  
  const secondarylight = '#FFE0B2'; // Light Orange
  const primarylight = '#C8E6C9'; // Light Green
  const secondary = '#FF9800'; // Orange
  const primary = '#4CAF50'; // Green
  const borderColor = theme.palette.grey[100];

  // Generate selling products data from API stats
  const sellingProductsData = useMemo(() => {
    const topProducts = dashboardStats?.top_selling_products || [];
    
    if (topProducts.length > 0) {
      const maxQuantity = Math.max(...topProducts.map(p => p.total_quantity || p.quantity || 1));
      return topProducts.slice(0, 4).map((product, index) => ({
        product: product.name || product.product_name || `منتج ${index + 1}`,
        price: parseFloat(product.price || product.total_revenue / (product.total_quantity || 1) || 0).toFixed(0),
        percent: Math.round(((product.total_quantity || product.quantity || 0) / maxQuantity) * 100),
        color: index % 2 === 0 ? 'primary' : 'secondary',
      }));
    }
    
    // Default data if no top products
    return [
      { product: 'لا توجد منتجات', price: '0', percent: 0, color: 'primary' },
    ];
  }, [dashboardStats]);

  if (loading) {
    return (
      <Paper sx={{ bgcolor: primary, border: `1px solid ${borderColor}`, minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }} variant="outlined">
        <CircularProgress sx={{ color: 'white' }} />
      </Paper>
    );
  }

  return (
    <Paper sx={{ bgcolor: primary, border: `1px solid ${borderColor}` }} variant="outlined">
      <CardContent>
        <Typography variant="h5" color="white">
          أفضل منتجاتي مبيعاً
        </Typography>
        <Typography variant="subtitle1" color="white" mb={4}>
          نظرة عامة 2025
        </Typography>

        <Box textAlign="center" mt={2} mb="-90px">
          <img src={SavingsImg} alt={SavingsImg} width={'300px'} />
        </Box>
      </CardContent>
      <Paper sx={{ overflow: 'hidden', zIndex: '1', position: 'relative', margin: '10px' }}>
        <Box p={3}>
          <Stack spacing={3}>
            {sellingProductsData.map((sell, i) => (
              <Box key={i}>
                <Stack
                  direction="row"
                  spacing={2}
                  mb={1}
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Box>
                    <Typography variant="h6">{sell.product}</Typography>
                    <Typography variant="subtitle2" color="textSecondary">
                      {sell.price} ريال
                    </Typography>
                  </Box>
                  <Chip
                    sx={{
                      backgroundColor: sell.color === 'primary' ? primarylight : secondarylight,
                      color: sell.color === 'primary' ? primary : secondary,
                      borderRadius: '4px',
                      width: 55,
                      height: 24,
                    }}
                    label={sell.percent + '%'}
                  />
                </Stack>
                <LinearProgress value={sell.percent} variant="determinate" color={sell.color} />
              </Box>
            ))}
          </Stack>
        </Box>
      </Paper>
    </Paper>
  );
};

export default SellingProducts;

