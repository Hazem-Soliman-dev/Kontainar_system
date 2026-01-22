import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  Avatar,
  Button,
  IconButton,
  Tooltip,
  Stack,
  Divider,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Store as StoreIcon,
  ContentCopy as CopyIcon,
  OpenInNew as ExternalLinkIcon,
  Settings as SettingsIcon,
  ChatBubbleOutline as ChatIcon,
  MoreVert as MoreIcon,
  Star as StarIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FileCopy as DuplicateIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
} from '@mui/icons-material';

const StoreCard = ({ store, onEnterDashboard, onExternalLink, onSettings, onChat, onMore }) => {
  const [copied, setCopied] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'paused':
        return 'warning';
      case 'draft':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'paused':
        return 'موقوف';
      case 'draft':
        return 'مسودة';
      default:
        return status;
    }
  };

  const getTagColor = (tag) => {
    const tagColors = {
      'Top Seller': '#FFD700',
      Electronics: '#4FC3F7',
      Fashion: '#BA68C8',
      Flagged: '#EF5350',
      New: '#81C784',
      'Home & Garden': '#4DB6AC',
      Sports: '#64B5F6',
    };
    return tagColors[tag] || '#9E9E9E';
  };

  const handleCopyDomain = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(store.domain);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyEmail = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(store.ownerEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMenuOpen = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMenuAction = (action) => {
    handleMenuClose();
    if (onMore) {
      onMore(store, action);
    } else {
      console.log(`${action} for:`, store.name);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
      notation: 'compact',
    }).format(amount);
  };

  return (
    <Card
      sx={{
        minWidth: 260,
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
        pb: 0,
      }}
    >
      <CardContent sx={{ p: 1, mb: 1, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header: Logo, Name, Status */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              mr: 2,
              bgcolor: 'primary.main',
              fontSize: '1.2rem',
            }}
          >
            {store.logo ? (
              <img src={store.logo} alt={store.name} style={{ width: '100%', height: '100%' }} />
            ) : (
              <StoreIcon />
            )}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }} noWrap>
              {store.name.length > 18 ? store.name.slice(0, 18) + '...' : store.name}
            </Typography>
            <Box
              sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexDirection: 'row' }}
            >
              <Typography variant="body2" color="text.secondary" noWrap>
                {store.domain.length > 25 ? store.domain.slice(0, 25) + '...' : store.domain}
              </Typography>
              <Tooltip title={copied ? 'تم النسخ!' : 'نسخ النطاق'}>
                <IconButton size="small" onClick={handleCopyDomain} sx={{ p: 0.5 }}>
                  <CopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          <Chip
            label={getStatusLabel(store.status)}
            color={getStatusColor(store.status)}
            size="small"
            sx={{ height: 24, bgcolor: getStatusColor(store.status) }}
          />
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Owner Information */}
        <Box sx={{ textAlign: 'left' }}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'left' }}>
              المالك:
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'left' }}>
              {store.ownerName}
            </Typography>
          </Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              textAlign: 'left',
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'left' }}>
              {store.ownerEmail}
            </Typography>
            <Tooltip title={copied ? 'تم النسخ!' : 'نسخ البريد الإلكتروني'}>
              <IconButton size="small" onClick={handleCopyEmail} sx={{ p: 0.5 }}>
                <CopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Performance Metrics */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            mb: 1,
            gap: 2,
            p: 2,
            bgcolor: 'background.paper',
            borderRadius: 1,
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              المبيعات
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {formatCurrency(store.gmv)}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              التقييم
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                flexDirection: 'row',
                justifyContent: 'center',
              }}
            >
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {store.rating || '-'}
              </Typography>
              <StarIcon sx={{ fontSize: 16, color: 'warning.main' }} />
            </Box>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              الطلبات
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {store.orders || 0}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              في الوقت المحدد
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {store.onTimePercentage ? `${store.onTimePercentage}%` : '-'}
            </Typography>
          </Box>
        </Box>

        {/* Tags/Categories */}
        {store.tags && store.tags.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            {store.tags.map((tag, index) => (
              <Chip
                key={index}
                label={tag}
                size="small"
                sx={{
                  bgcolor: getTagColor(tag),
                  color: 'white',
                  fontSize: '0.7rem',
                  height: 24,
                }}
              />
            ))}
          </Box>
        )}

        {/* Enter Dashboard Button */}
        <Button
          variant="contained"
          fullWidth
          onClick={(e) => {
            e.stopPropagation();
            if (onEnterDashboard) {
              onEnterDashboard(store);
            }
          }}
          sx={{
            mb: 1,
            bgcolor: '#763EBD',
            '&:hover': {
              bgcolor: '#6E35B7',
            },
            textTransform: 'none',
            fontWeight: 500,
          }}
        >
          دخول لوحة التحكم
        </Button>

        {/* Footer Icons */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            mt: 'auto',
            flex: 1,
            justifyContent: 'space-between',
            pt: 1,
            borderTop: '1px solid',
            borderColor: 'divider',
            mb: 0,
          }}
        >
          <Tooltip title="عرض المتجر">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                if (onExternalLink) {
                  onExternalLink(store);
                }
              }}
            >
              <ExternalLinkIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="الإعدادات">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                if (onSettings) {
                  onSettings(store);
                }
              }}
            >
              <SettingsIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="المحادثة">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                if (onChat) {
                  onChat(store);
                }
              }}
            >
              <ChatIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="المزيد من الخيارات">
            <IconButton size="small" onClick={handleMenuOpen}>
              <MoreIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>

        {/* More Options Menu */}
        <Menu
          anchorEl={anchorEl}
          open={openMenu}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={() => handleMenuAction('edit')}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>تعديل المتجر</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleMenuAction('duplicate')}>
            <ListItemIcon>
              <DuplicateIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>نسخ المتجر</ListItemText>
          </MenuItem>
          <Divider />
          {store.status === 'active' ? (
            <MenuItem onClick={() => handleMenuAction('pause')}>
              <ListItemIcon>
                <BlockIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>إيقاف المتجر</ListItemText>
            </MenuItem>
          ) : (
            <MenuItem onClick={() => handleMenuAction('activate')}>
              <ListItemIcon>
                <ActivateIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>تفعيل المتجر</ListItemText>
            </MenuItem>
          )}
          <Divider />
          <MenuItem onClick={() => handleMenuAction('delete')} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>حذف المتجر</ListItemText>
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
};

export default StoreCard;
