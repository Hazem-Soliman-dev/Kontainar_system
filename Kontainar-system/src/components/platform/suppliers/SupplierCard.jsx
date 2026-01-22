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
  Business as BusinessIcon,
  ContentCopy as CopyIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Settings as SettingsIcon,
  MoreVert as MoreIcon,
  Star as StarIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FileCopy as DuplicateIcon,
  Block as BlockIcon,
  CheckCircle as ActivateIcon,
  LocalShipping as DeliveryIcon,
} from '@mui/icons-material';

const SupplierCard = ({ supplier, onEnterDashboard, onContact, onSettings, onMore }) => {
  const [copied, setCopied] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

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

  const getSupplierTypeLabel = (type) => {
    switch (type) {
      case 'manufacturer':
        return 'مصنع';
      case 'wholesaler':
        return 'تاجر جملة';
      case 'distributor':
        return 'موزع';
      case 'importer':
        return 'مستورد';
      default:
        return type;
    }
  };

  const getTagColor = (tag) => {
    const tagColors = {
      'موثوق': '#4CAF50',
      'تسليم سريع': '#2196F3',
      'تسليم فوري': '#00BCD4',
      'أفضل مورد': '#FFD700',
      'جديد': '#81C784',
      'جودة عالية': '#9C27B0',
      'تشكيلة واسعة': '#FF9800',
      'علامات عالمية': '#E91E63',
      'معدات احترافية': '#3F51B5',
      'جودة مضمونة': '#009688',
      'معلق': '#EF5350',
      'ألعاب آمنة': '#8BC34A',
      'تعليمية': '#CDDC39',
    };
    return tagColors[tag] || '#9E9E9E';
  };

  const handleCopyEmail = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(supplier.email);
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
      onMore(supplier, action);
    } else {
      console.log(`${action} for:`, supplier.name);
    }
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
        pb: 0,
      }}
    >
      <CardContent sx={{ p: 1, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header: Logo, Name, Status */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              mr: 2,
              bgcolor: '#2ecc71',
              fontSize: '1.2rem',
            }}
          >
            {supplier.logo ? (
              <img src={supplier.logo} alt={supplier.name} style={{ width: '100%', height: '100%' }} />
            ) : (
              <BusinessIcon />
            )}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5, fontSize: '0.95rem' }} noWrap>
              {supplier.name.length > 20 ? supplier.name.slice(0, 20) + '...' : supplier.name}
            </Typography>
            <Chip
              label={getSupplierTypeLabel(supplier.supplierType)}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.7rem',
                bgcolor: 'primary.light',
                color: 'primary.main',
              }}
            />
          </Box>
          <Chip
            label={getStatusLabel(supplier.status)}
            color={getStatusColor(supplier.status)}
            size="small"
            sx={{ height: 24 }}
          />
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Contact Information */}
        <Box sx={{ textAlign: 'left' }}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mb: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <Typography variant="caption" color="text.secondary">
              جهة الاتصال:
            </Typography>
            <Typography variant="caption" color="text.primary" sx={{ fontWeight: 500 }}>
              {supplier.contactPerson}
            </Typography>
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" noWrap sx={{ flex: 1 }}>
              {supplier.email}
            </Typography>
            <Tooltip title={copied ? 'تم النسخ!' : 'نسخ البريد'}>
              <IconButton size="small" onClick={handleCopyEmail} sx={{ p: 0.3 }}>
                <CopyIcon fontSize="small" sx={{ fontSize: 14 }} />
              </IconButton>
            </Tooltip>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" noWrap sx={{ flex: 1 }}>
              {supplier.phone}
            </Typography>
            <Tooltip title={copied ? 'تم النسخ!' : 'نسخ البريد'}>
              <IconButton size="small" onClick={handleCopyEmail} sx={{ p: 0.3 }}>
                <CopyIcon fontSize="small" sx={{ fontSize: 14 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Performance Metrics */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 2,
            p: 2,
            bgcolor: 'background.paper',
            borderRadius: 1,
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              إجمالي الطلبات
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {supplier.totalOrders || 0}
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
                {supplier.rating || '-'}
              </Typography>
              <StarIcon sx={{ fontSize: 16, color: 'warning.main' }} />
            </Box>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              إجمالي القيمة
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
              {formatCurrency(supplier.totalValue)}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              التسليم في الوقت
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'center' }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {supplier.onTimeDelivery ? `${supplier.onTimeDelivery}%` : '-'}
              </Typography>
              <DeliveryIcon sx={{ fontSize: 14, color: 'success.main' }} />
            </Box>
          </Box>
        </Box>

        {/* Additional Info */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              وقت التسليم:
            </Typography>
            <Typography variant="caption" color="text.primary" sx={{ fontWeight: 500 }}>
              {supplier.leadTime} يوم
            </Typography>
          </Box>
        </Box>

        {/* Tags */}
        {supplier.tags && supplier.tags.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            {supplier.tags.map((tag, index) => (
              <Chip
                key={index}
                label={tag}
                size="small"
                sx={{
                  bgcolor: getTagColor(tag),
                  color: 'white',
                  fontSize: '0.7rem',
                  height: 22,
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
              onEnterDashboard(supplier);
            }
          }}
          sx={{
            mb: 2,
            bgcolor: '#2ecc71',
            '&:hover': {
              bgcolor: '#27ae60',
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
          <Tooltip title="تواصل">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                if (onContact) {
                  onContact(supplier);
                }
              }}
            >
              <PhoneIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="البريد الإلكتروني">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                window.location.href = `mailto:${supplier.email}`;
              }}
            >
              <EmailIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="الإعدادات">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                if (onSettings) {
                  onSettings(supplier);
                }
              }}
            >
              <SettingsIcon fontSize="small" />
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
            <ListItemText>تعديل المورد</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleMenuAction('duplicate')}>
            <ListItemIcon>
              <DuplicateIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>نسخ المورد</ListItemText>
          </MenuItem>
          <Divider />
          {supplier.status === 'active' ? (
            <MenuItem onClick={() => handleMenuAction('suspend')}>
              <ListItemIcon>
                <BlockIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>تعليق المورد</ListItemText>
            </MenuItem>
          ) : (
            <MenuItem onClick={() => handleMenuAction('activate')}>
              <ListItemIcon>
                <ActivateIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>تفعيل المورد</ListItemText>
            </MenuItem>
          )}
          <Divider />
          <MenuItem onClick={() => handleMenuAction('delete')} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>حذف المورد</ListItemText>
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
};

export default SupplierCard;

