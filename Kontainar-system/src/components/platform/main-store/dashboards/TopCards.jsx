import React, { useState, useEffect } from 'react';
import { Box, CardContent, Typography, Card, Avatar, Stack, alpha, useTheme } from '@mui/material';
import { Grid } from '@mui/material';
import {
  Store as StoreIcon,
  People as PeopleIcon,
  Inventory as InventoryIcon,
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as AttachMoneyIcon,
  Support as SupportIcon,
} from '@mui/icons-material';
import * as mainStoreApi from '../../../../services/mainStoreApi';

const TopCards = () => {
  const theme = useTheme();
  const [stats, setStats] = useState({
    totalSubStores: 0,
    totalCustomers: 0,
    publishedProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    supportTickets: 0,
  });

  // Fallback to localStorage for demo/offline mode
  const loadFromLocalStorage = () => {
    try {
      const subStoresData = JSON.parse(localStorage.getItem('subStoresData') || '[]');
      const products = JSON.parse(localStorage.getItem('products') || '[]');
      const publishedProducts = products.filter((p) => p.publishedToSubStores === true);
      const orders = JSON.parse(localStorage.getItem('subStoreOrders') || '[]');
      
      const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
      const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const uniqueCustomers = new Set(orders.map((o) => o.customer?.email || o.customer?.name || 'unknown'));

      setStats({
        totalSubStores: subStoresData.length,
        totalCustomers: uniqueCustomers.size,
        publishedProducts: publishedProducts.length,
        totalOrders: orders.length,
        totalRevenue: totalRevenue,
        supportTickets: 0,
      });
    } catch (error) {
      console.error('Error loading stats from localStorage:', error);
    }
  };

  useEffect(() => {
    const loadStats = async () => {
      try {
        // Try to fetch from API first
        const response = await mainStoreApi.getDashboardStats();
        
        if (response.success && response.data) {
          const data = response.data;
          setStats({
            totalSubStores: data.total_sub_stores || data.totalSubStores || 0,
            totalCustomers: data.total_customers || data.totalCustomers || 0,
            publishedProducts: data.total_published_products || data.publishedProducts || 0,
            totalOrders: data.total_orders || data.totalOrders || 0,
            totalRevenue: parseFloat(data.total_revenue || data.totalRevenue || 0),
            supportTickets: data.support_tickets || data.supportTickets || 0,
          });
        } else {
          // Fallback to localStorage
          loadFromLocalStorage();
        }
      } catch (error) {
        // Silently fallback to localStorage for 404 errors (endpoint not implemented yet)
        if (error.status !== 404) {
          // eslint-disable-next-line no-console
          console.error('Error loading stats from API, falling back to localStorage:', error);
        }
        loadFromLocalStorage();
      }
    };

    loadStats();
    
    // Refresh every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatRevenue = (value) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)} مليون`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)} ألف`;
    }
    return value.toLocaleString('ar-SA');
  };

  const topcards = [
    {
      icon: StoreIcon,
      title: 'المتاجر الفرعية',
      digits: stats.totalSubStores.toLocaleString('ar-SA'),
      bgcolor: 'success',
    },
    {
      icon: PeopleIcon,
      title: 'العملاء',
      digits: stats.totalCustomers.toLocaleString('ar-SA'),
      bgcolor: 'info',
    },
    {
      icon: InventoryIcon,
      title: 'المنتجات',
      digits: stats.publishedProducts.toLocaleString('ar-SA'),
      bgcolor: 'warning',
    },
    {
      icon: ShoppingCartIcon,
      title: 'الطلبات',
      digits: stats.totalOrders.toLocaleString('ar-SA'),
      bgcolor: 'error',
    },
    {
      icon: AttachMoneyIcon,
      title: 'الإيرادات',
      digits: formatRevenue(stats.totalRevenue),
      bgcolor: 'primary',
    },
    {
      icon: SupportIcon,
      title: 'الدعم الفني',
      digits: stats.supportTickets.toLocaleString('ar-SA'),
      bgcolor: 'secondary',
    },
  ];

  return (
    <Grid container spacing={3}>
      {topcards.map((topcard, i) => (
        <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
          <Card
            sx={{
              height: '100%',
              background: `linear-gradient(135deg, ${alpha(theme.palette[topcard.bgcolor].main, 0.1)} 0%, ${alpha(theme.palette[topcard.bgcolor].main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette[topcard.bgcolor].main, 0.2)}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: `0 8px 24px ${alpha(theme.palette[topcard.bgcolor].main, 0.3)}`,
              },
            }}
          >
            <CardContent>
              <Stack spacing={2} alignItems="center" textAlign="center">
                <Avatar
                  sx={{
                    bgcolor: theme.palette[topcard.bgcolor].main,
                    width: 56,
                    height: 56,
                    boxShadow: `0 4px 12px ${alpha(theme.palette[topcard.bgcolor].main, 0.4)}`,
                  }}
                >
                  <topcard.icon sx={{ fontSize: 28 }} />
                </Avatar>
                <Box>
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    {topcard.title}
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight={700}
                    color={theme.palette[topcard.bgcolor].main}
                  >
                    {topcard.digits}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default TopCards;
