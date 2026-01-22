import React, { useMemo } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import { Grid } from '@mui/material';
import { useSupplier } from '../../../../context/SupplierContext.jsx';

import icon1 from '../../../../assets/images/svgs/icon-tasks.svg';
import icon2 from '../../../../assets/images/svgs/icon-user-male.svg';
import icon3 from '../../../../assets/images/svgs/icon-account.svg';
import icon4 from '../../../../assets/images/svgs/icon-briefcase.svg';
import icon5 from '../../../../assets/images/svgs/icon-dd-cart.svg';
import icon6 from '../../../../assets/images/svgs/icon-dd-message-box.svg';

const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num?.toString() || '0';
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('ar-SA', {
    style: 'currency',
    currency: 'SAR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    notation: 'compact',
  }).format(amount);
};

const TopCards = () => {
  const { selectedSupplier } = useSupplier();

  const topcards = useMemo(() => {
    if (!selectedSupplier) {
      return [];
    }

    return [
      {
        icon: icon5,
        title: 'إجمالي الطلبات',
        digits: formatNumber(selectedSupplier.totalOrders || 0),
        bgcolor: 'error',
      },
      {
        icon: icon6,
        title: 'إجمالي القيمة',
        digits: formatCurrency(selectedSupplier.totalValue || 0),
        bgcolor: 'success',
      },
      {
        icon: icon4,
        title: 'المنتجات',
        digits: formatNumber(selectedSupplier.products?.length || 0),
        bgcolor: 'warning',
      },
      {
        icon: icon1,
        title: 'التقييم',
        digits: selectedSupplier.rating?.toFixed(1) || 'N/A',
        bgcolor: 'info',
      },
      {
        icon: icon2,
        title: 'التسليم في الوقت',
        digits: (selectedSupplier.onTimeDelivery || 0) + '%',
        bgcolor: 'primary',
      },
      {
        icon: icon3,
        title: 'وقت الاستجابة',
        digits: (selectedSupplier.responseTime || 0) + 'h',
        bgcolor: 'secondary',
      },
    ];
  }, [selectedSupplier]);

  if (!selectedSupplier) {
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
