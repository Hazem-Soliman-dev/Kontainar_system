import React, { useMemo } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import { Grid } from '@mui/material';
import { useSubStore } from '../../../../context/SubStoreContext.jsx';

import icon1 from '../../../../assets/images/svgs/icon-tasks.svg';
import icon2 from '../../../../assets/images/svgs/icon-user-male.svg';
import icon3 from '../../../../assets/images/svgs/icon-account.svg';
import icon4 from '../../../../assets/images/svgs/icon-briefcase.svg';
import icon5 from '../../../../assets/images/svgs/icon-dd-cart.svg';
import icon6 from '../../../../assets/images/svgs/icon-dd-message-box.svg';

// Map icon paths to imported icons
const iconMap = {
  '/images/svgs/icon-tasks.svg': icon1,
  '/images/svgs/icon-user-male.svg': icon2,
  '/images/svgs/icon-account.svg': icon3,
  '/images/svgs/icon-briefcase.svg': icon4,
  '/images/svgs/icon-dd-cart.svg': icon5,
  '/images/svgs/icon-dd-message-box.svg': icon6,
};

const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num?.toString() || '0';
};

const TopCards = () => {
  const { selectedStore } = useSubStore();

  const topcards = useMemo(() => {
    if (!selectedStore) {
      return [];
    }

    const returns = Math.round((selectedStore.returnRate || 0) * selectedStore.orders / 100);
    const issues = Math.round((selectedStore.refundRate || 0) * selectedStore.orders / 100);

    return [
      {
        icon: icon3,
        title: 'عملائي',
        digits: formatNumber(selectedStore.totalCustomers || 0),
        bgcolor: 'info',
      },
      {
        icon: icon4,
        title: 'منتجاتي',
        digits: formatNumber(selectedStore.totalProducts || 0),
        bgcolor: 'warning',
      },
      {
        icon: icon5,
        title: 'طلباتي',
        digits: formatNumber(selectedStore.orders || 0),
        bgcolor: 'error',
      },
      {
        icon: icon6,
        title: 'مبيعاتي',
        digits: formatNumber(selectedStore.monthlyRevenue || 0),
        bgcolor: 'primary',
      },
      {
        icon: icon2,
        title: 'المرتجعات',
        digits: formatNumber(returns),
        bgcolor: 'warning',
      },
      {
        icon: icon1,
        title: 'القضايا',
        digits: formatNumber(issues),
        bgcolor: 'secondary',
      },
    ];
  }, [selectedStore]);

  if (!selectedStore) {
    return null;
  }

  return (
    <Grid container spacing={3}>
      {topcards.map((topcard, i) => (
        <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
          <Box bgcolor={topcard.bgcolor + '.light'} textAlign="center">
            <CardContent>
              <img src={topcard.icon} alt={topcard.title} width="50" />
              <Typography
                color={topcard.bgcolor + '.main'}
                mt={1}
                variant="subtitle1"
                fontWeight={600}
              >
                {topcard.title}
              </Typography>
              <Typography color={topcard.bgcolor + '.main'} variant="h4" fontWeight={600}>
                {topcard.digits}
              </Typography>
            </CardContent>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
};

export default TopCards;
