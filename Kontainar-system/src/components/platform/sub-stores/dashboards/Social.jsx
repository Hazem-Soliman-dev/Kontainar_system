import React from 'react';
import { Link } from 'react-router-dom';
import { Stack, Typography, Avatar, Box, AvatarGroup } from '@mui/material';
import { IconMessage2 } from '@tabler/icons-react';
import { useSubStore } from '../../../../context/SubStoreContext.jsx';
import { Store as StoreIcon } from '@mui/icons-material';

import DashboardCard from '../../../shared/DashboardCard.jsx';

const Social = () => {
  const { selectedStore } = useSubStore();

  if (!selectedStore) {
    return null;
  }

  const formatDate = (dateString) => {
    if (!dateString) return new Date().toLocaleDateString('ar-SA');
    return new Date(dateString).toLocaleDateString('ar-SA');
  };

  return (
    <DashboardCard>
      <>
        <Stack direction="row" spacing={2}>
          <Avatar
            sx={{
              borderRadius: '8px',
              width: 70,
              height: 70,
              bgcolor: 'primary.main',
            }}
          >
            <StoreIcon sx={{ fontSize: 35 }} />
          </Avatar>
          <Box>
            <Typography variant="h5">
              {selectedStore.name} - أفضل أداء هذا الشهر!
            </Typography>
            <Typography variant="subtitle2" color="textSecondary">
              {formatDate(selectedStore.lastActivity)}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" justifyContent="space-between" mt={5}>
          <AvatarGroup max={4}>
            {selectedStore.staff?.slice(0, 4).map((member, index) => (
              <Avatar
                key={member.id || index}
                sx={{ bgcolor: 'primary.main' }}
                alt={member.name}
              >
                {member.name.charAt(0)}
              </Avatar>
            ))}
          </AvatarGroup>
          <Link to="/">
            <Box
              width="40px"
              height="40px"
              bgcolor="primary.light"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Typography
                color="primary.main"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <IconMessage2 width={22} />
              </Typography>
            </Box>
          </Link>
        </Stack>
      </>
    </DashboardCard>
  );
};

export default Social;
