import React from 'react';
import { Card, CardContent, Box, Skeleton, Stack } from '@mui/material';

const SupplierCardSkeleton = () => {
  return (
    <Card
      sx={{
        minWidth: 320,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
        boxShadow: 1,
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: 2,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardContent sx={{ p: 1, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header: Logo, Name, Type and Status */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
          <Skeleton variant="circular" width={48} height={48} sx={{ mr: 2 }} />
          <Box sx={{ flex: 1, textAlign: 'left' }}>
            <Skeleton variant="text" width="80%" height={24} sx={{ mb: 0.5 }} />
            <Skeleton variant="rectangular" width={80} height={20} sx={{ borderRadius: 1 }} />
          </Box>
          <Skeleton variant="rectangular" width={70} height={24} sx={{ borderRadius: 1 }} />
        </Box>

        {/* Divider */}
        <Box sx={{ width: '100%', height: 1, bgcolor: 'divider', mb: 2 }} />

        {/* Contact Information */}
        <Box sx={{ mb: 2, textAlign: 'left' }}>
          <Skeleton variant="text" width="60%" height={14} sx={{ mb: 0.5 }} />
          <Skeleton variant="text" width="75%" height={14} sx={{ mb: 0.5 }} />
          <Skeleton variant="text" width="55%" height={14} />
        </Box>

        {/* Metrics - 2x2 Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 2,
            mb: 2,
            p: 2,
            bgcolor: 'background.paper',
            borderRadius: 1,
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Skeleton variant="text" width="70%" height={12} sx={{ mb: 0.5, mx: 'auto' }} />
            <Skeleton variant="text" width="50%" height={20} sx={{ mx: 'auto' }} />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Skeleton variant="text" width="70%" height={12} sx={{ mb: 0.5, mx: 'auto' }} />
            <Skeleton variant="text" width="50%" height={20} sx={{ mx: 'auto' }} />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Skeleton variant="text" width="70%" height={12} sx={{ mb: 0.5, mx: 'auto' }} />
            <Skeleton variant="text" width="50%" height={20} sx={{ mx: 'auto' }} />
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Skeleton variant="text" width="70%" height={12} sx={{ mb: 0.5, mx: 'auto' }} />
            <Skeleton variant="text" width="50%" height={20} sx={{ mx: 'auto' }} />
          </Box>
        </Box>

        {/* Additional Info */}
        <Box sx={{ mb: 2 }}>
          <Skeleton variant="text" width="100%" height={12} sx={{ mb: 0.5 }} />
          <Skeleton variant="text" width="100%" height={12} />
        </Box>

        {/* Tags */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Skeleton variant="rectangular" width={90} height={22} sx={{ borderRadius: 1 }} />
          <Skeleton variant="rectangular" width={80} height={22} sx={{ borderRadius: 1 }} />
        </Box>

        {/* Enter Dashboard Button */}
        <Skeleton
          variant="rectangular"
          width="100%"
          height={36}
          sx={{ borderRadius: 1, mb: 2 }}
        />

        {/* Footer Icons */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            mt: 'auto',
            justifyContent: 'space-between',
            pt: 1,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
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

export default SupplierCardSkeleton;

