import React from 'react';
import { Card, CardContent, Box, Skeleton, Stack } from '@mui/material';

const StoreCardSkeleton = () => {
  return (
    <Card
      sx={{
        minWidth: 320,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
        boxShadow: 2,
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: 4,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header: Logo and Name */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, flexDirection: 'row-reverse' }}>
          <Skeleton variant="circular" width={48} height={48} sx={{ ml: 2 }} />
          <Box sx={{ flex: 1, textAlign: 'right' }}>
            <Skeleton variant="text" width="60%" height={24} sx={{ mb: 0.5, ml: 'auto' }} />
            <Skeleton variant="text" width="40%" height={16} sx={{ ml: 'auto' }} />
          </Box>
          <Skeleton variant="rectangular" width={60} height={24} sx={{ borderRadius: 1 }} />
        </Box>

        {/* Domain */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, flexDirection: 'row-reverse', justifyContent: 'flex-end' }}>
          <Skeleton variant="text" width="50%" height={16} />
        </Box>

        {/* Owner Section */}
        <Box sx={{ mb: 2, textAlign: 'right' }}>
          <Skeleton variant="text" width="30%" height={14} sx={{ mb: 0.5, ml: 'auto' }} />
          <Skeleton variant="text" width="70%" height={16} sx={{ ml: 'auto' }} />
          <Skeleton variant="text" width="60%" height={14} sx={{ mt: 0.5, ml: 'auto' }} />
        </Box>

        {/* Metrics - 2 Columns */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
          <Box sx={{ textAlign: 'right' }}>
            <Skeleton variant="text" width="50%" height={12} sx={{ mb: 0.5, ml: 'auto' }} />
            <Skeleton variant="text" width="70%" height={20} sx={{ ml: 'auto' }} />
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Skeleton variant="text" width="50%" height={12} sx={{ mb: 0.5, ml: 'auto' }} />
            <Skeleton variant="text" width="70%" height={20} sx={{ ml: 'auto' }} />
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Skeleton variant="text" width="50%" height={12} sx={{ mb: 0.5, ml: 'auto' }} />
            <Skeleton variant="text" width="70%" height={20} sx={{ ml: 'auto' }} />
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Skeleton variant="text" width="50%" height={12} sx={{ mb: 0.5, ml: 'auto' }} />
            <Skeleton variant="text" width="70%" height={20} sx={{ ml: 'auto' }} />
          </Box>
        </Box>

        {/* Tags */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Skeleton variant="rectangular" width={80} height={24} sx={{ borderRadius: 1 }} />
          <Skeleton variant="rectangular" width={70} height={24} sx={{ borderRadius: 1 }} />
        </Box>

        {/* Enter Dashboard Button */}
        <Skeleton
          variant="rectangular"
          width="100%"
          height={40}
          sx={{ borderRadius: 1, mb: 2 }}
        />

        {/* Footer Icons */}
        <Stack
          direction="row-reverse"
          spacing={1}
          sx={{ mt: 'auto', justifyContent: 'space-between', pt: 1 }}
        >
          <Skeleton variant="circular" width={32} height={32} />
          <Skeleton variant="circular" width={32} height={32} />
          <Skeleton variant="circular" width={32} height={32} />
          <Skeleton variant="circular" width={32} height={32} />
        </Stack>
      </CardContent>
    </Card>
  );
};

export default StoreCardSkeleton;

