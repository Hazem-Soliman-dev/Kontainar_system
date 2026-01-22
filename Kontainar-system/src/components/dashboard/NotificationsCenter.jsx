import React, { useState } from 'react';
import {
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Box,
  Typography,
  Stack,
  Divider,
  Button,
  Avatar,
  Chip,
  useTheme,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  ShoppingCart as OrderIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Delete as DeleteIcon,
  DoneAll as MarkReadIcon,
} from '@mui/icons-material';

/**
 * NotificationsCenter Component
 * Dropdown notifications menu for admin dashboard
 */

// Mock notifications - in production, fetch from API
const mockNotifications = [
  {
    id: 1,
    type: 'order',
    title: 'طلب جديد #1234',
    message: 'تم استلام طلب جديد بقيمة 450 ر.س',
    time: 'منذ 5 دقائق',
    read: false,
  },
  {
    id: 2,
    type: 'warning',
    title: 'مخزون منخفض',
    message: 'منتج "سماعة بلوتوث" أقل من 5 قطع',
    time: 'منذ ساعة',
    read: false,
  },
  {
    id: 3,
    type: 'success',
    title: 'تم شحن الطلب',
    message: 'تم شحن الطلب #1230 بنجاح',
    time: 'منذ 3 ساعات',
    read: true,
  },
  {
    id: 4,
    type: 'info',
    title: 'تحديث النظام',
    message: 'سيتم إجراء صيانة مجدولة غداً',
    time: 'منذ يوم',
    read: true,
  },
];

const NotificationsCenter = ({ 
  notifications: propNotifications,
  maxDisplay = 5,
  onMarkRead,
  onClearAll,
  onViewAll,
}) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState(propNotifications || mockNotifications);
  
  const open = Boolean(anchorEl);
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    if (onMarkRead) onMarkRead();
  };

  const handleClearAll = () => {
    setNotifications([]);
    if (onClearAll) onClearAll();
    handleClose();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'order': return <OrderIcon />;
      case 'warning': return <WarningIcon />;
      case 'success': return <SuccessIcon />;
      case 'error': return <ErrorIcon />;
      default: return <InfoIcon />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'order': return 'primary';
      case 'warning': return 'warning';
      case 'success': return 'success';
      case 'error': return 'error';
      default: return 'info';
    }
  };

  return (
    <>
      <IconButton
        onClick={handleOpen}
        sx={{
          color: 'inherit',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            width: 360,
            maxHeight: 480,
            borderRadius: 2,
            overflow: 'hidden',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* Header */}
        <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight={700}>
              الإشعارات
            </Typography>
            {unreadCount > 0 && (
              <Chip label={`${unreadCount} جديد`} size="small" color="error" />
            )}
          </Stack>
        </Box>

        {/* Notifications List */}
        <Box sx={{ maxHeight: 320, overflow: 'auto' }}>
          {notifications.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <NotificationsIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                لا توجد إشعارات
              </Typography>
            </Box>
          ) : (
            notifications.slice(0, maxDisplay).map((notification) => (
              <MenuItem
                key={notification.id}
                onClick={handleClose}
                sx={{
                  py: 1.5,
                  px: 2,
                  bgcolor: notification.read ? 'transparent' : 'action.hover',
                  '&:hover': { bgcolor: 'action.selected' },
                }}
              >
                <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ width: '100%' }}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: `${getNotificationColor(notification.type)}.lighter`,
                      color: `${getNotificationColor(notification.type)}.main`,
                    }}
                  >
                    {getNotificationIcon(notification.type)}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {notification.title}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {notification.message}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {notification.time}
                    </Typography>
                  </Box>
                  {!notification.read && (
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        flexShrink: 0,
                        mt: 1,
                      }}
                    />
                  )}
                </Stack>
              </MenuItem>
            ))
          )}
        </Box>

        {/* Footer */}
        {notifications.length > 0 && (
          <Box sx={{ p: 1.5, borderTop: `1px solid ${theme.palette.divider}` }}>
            <Stack direction="row" spacing={1}>
              <Button
                fullWidth
                size="small"
                startIcon={<MarkReadIcon />}
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0}
                sx={{ textTransform: 'none' }}
              >
                تحديد الكل كمقروء
              </Button>
              <Button
                fullWidth
                size="small"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={handleClearAll}
                sx={{ textTransform: 'none' }}
              >
                مسح الكل
              </Button>
            </Stack>
          </Box>
        )}
      </Menu>
    </>
  );
};

export default NotificationsCenter;
