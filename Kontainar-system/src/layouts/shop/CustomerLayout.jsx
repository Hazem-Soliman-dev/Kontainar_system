import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  ShoppingBag as OrdersIcon,
  Favorite as WishlistIcon,
  LocationOn as AddressIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { authAPI } from '../../api/auth.js';

/**
 * CustomerLayout
 * Layout for customer account area with sidebar navigation
 */

const CustomerLayout = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const location = useLocation();
  const [user, setUser] = useState(authAPI.getStoredUser());

  // Listen for auth changes (login/logout) to sync across all tabs
  useEffect(() => {
    const handleAuthLogin = (event) => {
      setUser(event.detail?.user || authAPI.getStoredUser());
    };

    const handleAuthLogout = () => {
      setUser(null);
      // Redirect to home if logged out
      if (window.location.pathname.startsWith('/account')) {
        window.location.href = '/';
      }
    };

    const handleStorageChange = (e) => {
      // Handle storage events from other tabs
      if (e.key === 'auth_token' || e.key === 'user') {
        const currentUser = authAPI.getStoredUser();
        setUser(currentUser);

        // Redirect if logged out
        if (!currentUser && window.location.pathname.startsWith('/account')) {
          window.location.href = '/';
        }
      }
    };

    // Listen for custom auth events (same tab)
    window.addEventListener('auth:login', handleAuthLogin);
    window.addEventListener('auth:logout', handleAuthLogout);
    window.addEventListener('auth:user-updated', handleAuthLogin);

    // Listen for storage events (other tabs/windows)
    window.addEventListener('storage', handleStorageChange);

    // Also check periodically (fallback)
    const interval = setInterval(() => {
      const currentUser = authAPI.getStoredUser();
      if (currentUser?.id !== user?.id) {
        setUser(currentUser);

        // Redirect if logged out
        if (!currentUser && window.location.pathname.startsWith('/account')) {
          window.location.href = '/';
        }
      }
    }, 2000);

    return () => {
      window.removeEventListener('auth:login', handleAuthLogin);
      window.removeEventListener('auth:logout', handleAuthLogout);
      window.removeEventListener('auth:user-updated', handleAuthLogin);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user?.id]);

  const menuItems = [
    { label: t('لوحة التحكم'), path: '/admin', icon: <DashboardIcon /> },
    { label: t('طلباتي'), path: '/account/orders', icon: <OrdersIcon /> },
    { label: t('قائمة الرغبات'), path: '/account/wishlist', icon: <WishlistIcon /> },
    { label: t('العناوين'), path: '/account/addresses', icon: <AddressIcon /> },
    { label: t('الإعدادات'), path: '/account/settings', icon: <SettingsIcon /> },
  ];

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin' || location.pathname.startsWith('/admin');
    }
    if (path === '/account') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await authAPI.logout();
    window.location.href = '/';
  };

  return (
    <Box
      sx={{
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'radial-gradient(circle at top, #020617 0, #020617 45%, #000 100%)'
            : 'radial-gradient(circle at top, #eff6ff 0, #f9fafb 40%, #ffffff 100%)',
        py: 4,
        minHeight: '100vh',
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={3}>
          {/* Sidebar */}
          <Grid size={{ xs: 12, md: 2.5, lg: 2 }}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: '0 8px 24px rgba(15,23,42,0.1)',
                position: 'sticky',
                top: 100,
              }}
            >
              <CardContent sx={{ p: 0 }}>
                {/* User Info */}
                <Box sx={{ p: 2.5, textAlign: 'center' }}>
                  <Avatar
                    src={user?.avatar}
                    alt={user?.name}
                    sx={{
                      width: 64,
                      height: 64,
                      mx: 'auto',
                      mb: 1.5,
                      bgcolor: theme.palette.primary.main,
                      fontSize: '1.5rem',
                    }}
                  >
                    {user?.name?.charAt(0) || 'U'}
                  </Avatar>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {user?.name || t('مستخدم')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {user?.email || ''}
                  </Typography>
                </Box>

                <Divider />

                {/* Navigation */}
                <List sx={{ p: 1 }}>
                  {menuItems.map((item) => (
                    <ListItem key={item.path} disablePadding>
                      <ListItemButton
                        component={Link}
                        to={item.path}
                        selected={isActive(item.path)}
                        sx={{
                          borderRadius: 2,
                          mb: 0.5,
                          py: 1,
                          '&.Mui-selected': {
                            bgcolor: `${theme.palette.primary.main}15`,
                            color: theme.palette.primary.main,
                            '& .MuiListItemIcon-root': {
                              color: theme.palette.primary.main,
                            },
                          },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                        <ListItemText
                          primary={item.label}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>

                <Divider />

                {/* Logout */}
                <List sx={{ p: 1 }}>
                  <ListItem disablePadding>
                    <ListItemButton
                      onClick={handleLogout}
                      sx={{
                        borderRadius: 2,
                        py: 1,
                        color: 'error.main',
                        '& .MuiListItemIcon-root': {
                          color: 'error.main',
                        },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <LogoutIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary={t('تسجيل الخروج')}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItemButton>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Main Content - Wider area */}
          <Grid size={{ xs: 12, md: 9.5, lg: 10 }}>
            <Outlet />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default CustomerLayout;
