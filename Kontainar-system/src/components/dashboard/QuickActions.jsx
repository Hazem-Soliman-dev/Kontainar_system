import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  Button,
  Stack,
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Inventory as InventoryIcon,
  ShoppingCart as OrderIcon,
  Store as StoreIcon,
  LocalShipping as ShippingIcon,
  Receipt as InvoiceIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';

/**
 * QuickActions Component
 * Dashboard quick action buttons for common admin tasks
 */

const defaultActions = [
  {
    id: 'add-product',
    label: 'إضافة منتج',
    icon: <AddIcon />,
    to: '/main-store/products/add',
    color: 'primary',
    description: 'إضافة منتج جديد للكتالوج',
  },
  {
    id: 'view-orders',
    label: 'الطلبات',
    icon: <OrderIcon />,
    to: '/main-store/orders',
    color: 'warning',
    description: 'عرض وإدارة الطلبات',
  },
  {
    id: 'manage-inventory',
    label: 'المخزون',
    icon: <InventoryIcon />,
    to: '/main-store/inventory',
    color: 'info',
    description: 'إدارة مخزون المنتجات',
  },
  {
    id: 'manage-stores',
    label: 'المتاجر',
    icon: <StoreIcon />,
    to: '/main-store/substores',
    color: 'success',
    description: 'إدارة المتاجر الفرعية',
  },
  {
    id: 'shipping',
    label: 'الشحن',
    icon: <ShippingIcon />,
    to: '/main-store/shipping',
    color: 'secondary',
    description: 'إعدادات الشحن والتوصيل',
  },
  {
    id: 'analytics',
    label: 'التحليلات',
    icon: <AnalyticsIcon />,
    to: '/main-store/analytics',
    color: 'error',
    description: 'تقارير وإحصائيات',
  },
];

const QuickActions = ({ 
  actions = defaultActions,
  variant = 'grid', // 'grid' | 'inline' | 'compact'
  maxItems = 6,
}) => {
  const theme = useTheme();
  const displayedActions = actions.slice(0, maxItems);

  if (variant === 'inline') {
    return (
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {displayedActions.map((action) => (
          <Tooltip key={action.id} title={action.description}>
            <Button
              component={Link}
              to={action.to}
              variant="outlined"
              size="small"
              startIcon={action.icon}
              color={action.color}
              sx={{
                borderRadius: 999,
                textTransform: 'none',
                mb: 1,
              }}
            >
              {action.label}
            </Button>
          </Tooltip>
        ))}
      </Stack>
    );
  }

  if (variant === 'compact') {
    return (
      <Stack direction="row" spacing={1}>
        {displayedActions.map((action) => (
          <Tooltip key={action.id} title={action.label}>
            <IconButton
              component={Link}
              to={action.to}
              color={action.color}
              sx={{
                bgcolor: `${action.color}.lighter`,
                '&:hover': {
                  bgcolor: `${action.color}.light`,
                },
              }}
            >
              {action.icon}
            </IconButton>
          </Tooltip>
        ))}
      </Stack>
    );
  }

  // Grid variant (default)
  return (
    <Grid container spacing={2}>
      {displayedActions.map((action) => (
        <Grid item xs={6} sm={4} md={2} key={action.id}>
          <Card
            component={Link}
            to={action.to}
            sx={{
              textDecoration: 'none',
              height: '100%',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: theme.shadows[8],
                borderColor: `${action.color}.main`,
              },
            }}
          >
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: `${action.color}.lighter`,
                  color: `${action.color}.main`,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                {React.cloneElement(action.icon, { sx: { fontSize: 28 } })}
              </Box>
              <Typography variant="subtitle2" fontWeight={600}>
                {action.label}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default QuickActions;
