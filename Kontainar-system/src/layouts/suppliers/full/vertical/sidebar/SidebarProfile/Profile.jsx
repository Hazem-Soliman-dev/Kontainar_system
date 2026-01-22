import React from 'react';
import { Box, Avatar, Typography, IconButton, Tooltip, useMediaQuery, Chip } from '@mui/material';
import { CustomizerContext } from '../../../../../../context/CustomizerContext.jsx';
import { useContext } from 'react';
import img1 from '../../../../../../assets/images/profile/user-1.jpg';
import { IconPower, IconBuildingStore } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useSupplier } from '../../../../../../context/SupplierContext.jsx';

export const Profile = () => {
  const { isSidebarHover, isCollapse } = useContext(CustomizerContext);
  const { selectedSupplier, loading } = useSupplier();

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const hideMenu = lgUp ? isCollapse == 'mini-sidebar' && !isSidebarHover : '';

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending':
        return 'warning';
      case 'suspended':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'pending':
        return 'قيد المراجعة';
      case 'suspended':
        return 'معلق';
      default:
        return status;
    }
  };

  return (
    <Box
      display={'flex'}
      alignItems="center"
      gap={2}
      sx={{ m: 3, p: 2, bgcolor: `${'success.light'}` }}
    >
      {!hideMenu ? (
        <>
          <Avatar 
            alt={selectedSupplier?.name || 'Supplier'} 
            src={selectedSupplier?.logo || img1}
            sx={{ bgcolor: 'success.main' }}
          >
            {!selectedSupplier?.logo && <IconBuildingStore size="20" />}
          </Avatar>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h6" color="textPrimary" noWrap>
              {selectedSupplier?.name?.substring(0, 20) || 'المورد'}
              {selectedSupplier?.name?.length > 20 && '...'}
            </Typography>
            <Chip 
              label={selectedSupplier ? getStatusLabel(selectedSupplier.status) : 'مورد'} 
              color={selectedSupplier ? getStatusColor(selectedSupplier.status) : 'default'}
              size="small"
              sx={{ height: 20, fontSize: '0.7rem', mt: 0.5 }}
            />
          </Box>
          <Box sx={{ ml: 'auto' }}>
            <Tooltip title="Logout" placement="top">
              <IconButton
                color="primary"
                component={Link}
                to="/auth/login"
                aria-label="logout"
                size="small"
              >
                <IconPower size="20" />
              </IconButton>
            </Tooltip>
          </Box>
        </>
      ) : (
        ''
      )}
    </Box>
  );
};
