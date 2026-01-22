import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Skeleton,
  Stack,
} from '@mui/material';

/**
 * ProductCardSkeleton Component
 * Loading skeleton for product cards
 */

const ProductCardSkeleton = ({ variant = 'default' }) => {
  if (variant === 'horizontal') {
    return (
      <Card sx={{ borderRadius: 3, display: 'flex', p: 2 }}>
        <Skeleton
          variant="rectangular"
          width={120}
          height={120}
          sx={{ borderRadius: 2, flexShrink: 0 }}
        />
        <Box sx={{ flex: 1, ml: 2 }}>
          <Skeleton width="80%" height={24} />
          <Skeleton width="50%" height={20} sx={{ mt: 1 }} />
          <Skeleton width="30%" height={28} sx={{ mt: 2 }} />
        </Box>
      </Card>
    );
  }

  return (
    <Card sx={{ borderRadius: 3, height: '100%' }}>
      <Skeleton
        variant="rectangular"
        height={200}
        sx={{ borderRadius: '12px 12px 0 0' }}
        animation="wave"
      />
      <CardContent sx={{ p: 2 }}>
        <Stack spacing={1}>
          <Skeleton width="70%" height={24} animation="wave" />
          <Skeleton width="40%" height={20} animation="wave" />
          <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
            <Skeleton width="35%" height={28} animation="wave" />
            <Skeleton variant="circular" width={36} height={36} animation="wave" />
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

/**
 * ProductGridSkeleton Component
 * Grid of skeleton cards for loading state
 */

export const ProductGridSkeleton = ({ count = 8, columns = { xs: 1, sm: 2, md: 3, lg: 4 } }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <Box
          key={index}
          sx={{
            gridColumn: 'span 1',
          }}
        >
          <ProductCardSkeleton />
        </Box>
      ))}
    </>
  );
};

/**
 * CategoryCardSkeleton Component
 * Loading skeleton for category cards
 */

export const CategoryCardSkeleton = () => {
  return (
    <Card sx={{ borderRadius: 3 }}>
      <Skeleton
        variant="rectangular"
        height={140}
        animation="wave"
      />
      <CardContent sx={{ p: 2 }}>
        <Skeleton width="60%" height={24} animation="wave" />
        <Skeleton width="40%" height={16} sx={{ mt: 1 }} animation="wave" />
      </CardContent>
    </Card>
  );
};

/**
 * PageSkeleton Component
 * Full page loading skeleton
 */

export const PageSkeleton = () => {
  return (
    <Box sx={{ p: 4 }}>
      <Skeleton variant="rectangular" width="100%" height={300} sx={{ borderRadius: 3, mb: 4 }} />
      <Skeleton width="40%" height={40} sx={{ mb: 2 }} />
      <Stack direction="row" spacing={2} sx={{ mb: 4 }}>
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} width={100} height={36} sx={{ borderRadius: 999 }} />
        ))}
      </Stack>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 3,
        }}
      >
        <ProductGridSkeleton count={8} />
      </Box>
    </Box>
  );
};

export default ProductCardSkeleton;
