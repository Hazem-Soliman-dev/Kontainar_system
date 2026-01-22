import { useContext, useMemo, useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Container,
  Button,
  IconButton,
  Stack,
  useTheme,
  Tooltip,
  Badge,
  useMediaQuery,
  Menu,
  MenuItem,
  Divider,
  Avatar,
  ListItemIcon,
  ListItemText,
  alpha,
  Zoom,
  Backdrop,
  Fade,
} from '@mui/material';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import LanguageIcon from '@mui/icons-material/Language';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import FavoriteIcon from '@mui/icons-material/Favorite';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useTranslation } from 'react-i18next';
import { CustomizerContext } from '../../context/CustomizerContext.jsx';
import { ProductContext } from '../../context/EcommerceContext/index.jsx';
import { authAPI } from '../../api/auth.js';
import CartDrawer from '../../components/shop/CartDrawer.jsx';
import WishlistDrawer from '../../components/shop/WishlistDrawer.jsx';
import SearchBar from '../../components/shop/SearchBar.jsx';

/**
 * ShopHeader
 * تصميم "Ultra Premium" احترافي
 * يركز على الجماليات البصرية وتجربة المستخدم السلسة
 */

const ShopHeader = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const isMdUp = useMediaQuery((th) => th.breakpoints.up('md'));

  const { activeMode, setActiveMode, isLanguage, setIsLanguage, setActiveDir } =
    useContext(CustomizerContext);
  const { cartItems, wishList } = useContext(ProductContext);
  const { t, i18n } = useTranslation();

  const isHomePage = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(authAPI.isAuthenticated());
  const [user, setUser] = useState(authAPI.getStoredUser());

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleAuthLogin = (event) => {
      setUser(event.detail?.user || authAPI.getStoredUser());
      setIsAuthenticated(true);
    };

    const handleAuthLogout = () => {
      setUser(null);
      setIsAuthenticated(false);
    };

    const handleStorageChange = (e) => {
      if (e.key === 'auth_token' || e.key === 'user') {
        const currentUser = authAPI.getStoredUser();
        const currentAuth = authAPI.isAuthenticated();
        setUser(currentUser);
        setIsAuthenticated(currentAuth);
      }
    };

    window.addEventListener('auth:login', handleAuthLogin);
    window.addEventListener('auth:logout', handleAuthLogout);
    window.addEventListener('auth:user-updated', handleAuthLogin);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('auth:login', handleAuthLogin);
      window.removeEventListener('auth:logout', handleAuthLogout);
      window.removeEventListener('auth:user-updated', handleAuthLogin);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const cartItemCount = cartItems?.reduce((sum, item) => sum + (item.quantity || 1), 0) || 0;
  const wishlistCount = wishList?.length || 0;

  const mainNavItems = useMemo(
    () => [
      { label: t('الرئيسية'), to: '/' },
      { label: t('الفئات'), to: '/categories' },
      { label: t('المنتجات'), to: '/products' },
      { label: t('من نحن'), to: '/about' },
      { label: t('اتصل بنا'), to: '/contact' },
    ],
    [t],
  );

  const handleToggleTheme = () => {
    setActiveMode(activeMode === 'light' ? 'dark' : 'light');
  };

  const handleToggleLanguage = () => {
    const nextLang = isLanguage === 'ar' ? 'en' : 'ar';
    setIsLanguage(nextLang);
    setActiveDir(nextLang === 'ar' ? 'rtl' : 'ltr');
    i18n.changeLanguage(nextLang);
  };

  const handleOpenUserMenu = (event) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setUserMenuAnchor(null);
  };

  const handleLogout = async () => {
    await authAPI.logout();
    handleCloseUserMenu();
    navigate('/');
  };

  // --- DESIGN SYSTEM & STYLES ---

  const isLight = theme.palette.mode === 'light';

  // LOGIC MATRIX:
  // ---------------------------------------------------------
  // Page   | Mode  | Scrolled | Text      | Background
  // ---------------------------------------------------------
  // Home   | Any   | No       | White     | Transparent
  // Home   | Any   | Yes      | White     | Dark Glass
  // Others | Light | No       | Black     | Transparent (assuming light hero/bg) or White
  // Others | Light | Yes      | Black     | White Glass
  // Others | Dark  | No       | White     | Transparent
  // Others | Dark  | Yes      | White     | Dark Glass
  // ---------------------------------------------------------

  // Pages that ALWAYS have a Dark Hero/Slider where white text is required at top
  const isDarkHeroPage = ['/'].includes(location.pathname);

  // Determine Content Color
  // If Home: Always White
  // If Dark Mode: Always White
  // If Light Mode & Not Home: Black
  const contentColor = isDarkHeroPage || !isLight ? '#ffffff' : theme.palette.text.primary;

  // Header Background
  const headerBg = scrolled
    ? isLight && !isDarkHeroPage
      ? 'rgba(255,255,255,0.8)'
      : '#222a38cc' // Scrolled: White Glass (Light) or Dark Glass
    : 'transparent'; // Top: Always Transparent

  const backdropFilter = scrolled ? 'blur(16px) saturate(180%)' : 'none';

  const headerShadow = scrolled
    ? isLight && !isDarkHeroPage
      ? '0 4px 30px rgba(0, 0, 0, 0.05)'
      : '0 4px 30px rgba(0, 0, 0, 0.4)'
    : 'none';

  const headerBorder = scrolled ? `1px solid ${alpha(theme.palette.divider, 0.08)}` : 'none';

  // Ultra Premium clean Nav Button
  const navButtonStyle = {
    color: contentColor,
    fontWeight: 800,
    fontSize: '0.95rem',
    mx: 1,
    px: 0.5,
    minWidth: 'auto',
    borderRadius: 0,
    textTransform: 'none',
    bgcolor: 'transparent',
    position: 'relative',
    transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    letterSpacing: '0.2px',
    '&::after': {
      content: '""',
      position: 'absolute',
      width: '0%',
      height: '2px',
      bottom: '-4px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: contentColor === '#ffffff' ? '#ffffff' : theme.palette.primary.main,
      transition: 'width 0.3s ease',
      borderRadius: '2px',
    },
    '&:hover': {
      bgcolor: 'transparent',
      color: contentColor === '#ffffff' ? alpha('#ffffff', 0.8) : theme.palette.primary.main,
      '&::after': {
        width: '100%',
      },
    },
    '&.active': {
      color: contentColor === '#ffffff' ? '#ffffff' : theme.palette.primary.main,
      '&::after': {
        width: '100%',
      },
    },
  };

  // Modern Icon Button Styles
  const iconButtonStyle = {
    color: contentColor,
    padding: '8px',
    transition: 'all 0.2s ease-in-out',
    borderRadius: '12px',
    border: `1px solid ${alpha(contentColor, 0.2)}`,
    bgcolor: contentColor === '#ffffff' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.05)',
    '&:hover': {
      bgcolor: alpha(theme.palette.primary.main, 0.1),
      color: theme.palette.primary.main,
      borderColor: theme.palette.primary.main,
      transform: 'translateY(-2px)',
    },
  };

  const languageLabel = isLanguage === 'ar' ? 'EN' : 'عربي';
  // Logo Container
  const logoContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: scrolled ? 42 : 50,
    height: scrolled ? 42 : 50,
    borderRadius: '14px',
    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
    color: '#fff',
    boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.25)}`,
    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: headerBg,
          backdropFilter: backdropFilter,
          boxShadow: headerShadow,
          borderBottom: headerBorder,
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          height: scrolled ? 72 : 96,
          justifyContent: 'center',
          color: contentColor,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar
            disableGutters
            sx={{ justifyContent: 'space-between', minHeight: '100% !important' }}
          >
            {/* 1. Left Section: Logo & Mobile Menu */}
            <Stack direction="row" alignItems="center" spacing={2}>
              {!isMdUp && (
                <IconButton onClick={() => setMobileMenuOpen(true)} sx={iconButtonStyle}>
                  <MenuIcon />
                </IconButton>
              )}

              <RouterLink
                to="/"
                style={{
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                }}
              >
                <Box sx={logoContainerStyle}>
                  <ShoppingBagIcon fontSize={scrolled ? 'small' : 'medium'} />
                </Box>
                <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 800,
                      letterSpacing: '-0.5px',
                      fontFamily: "'Outfit', 'Cairo', sans-serif",
                      // User requested: White in Light Mode (Top) -> Black (Scroll)
                      // And Black in Dark Mode (Top) -> White (Scroll)
                      // contentColor variable already holds this exact logic.
                      color: contentColor,
                      lineHeight: 1,
                      fontSize: scrolled ? '1.25rem' : '1.5rem',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    KONTAINAR
                  </Typography>
                </Box>
              </RouterLink>
            </Stack>

            {/* 2. Middle Section: Search Bar & Navigation (Desktop) */}
            <Box
              sx={{
                flex: 1,
                display: { xs: 'none', md: 'flex' },
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                maxWidth: { md: '600px', lg: '800px' }, // Restrict max width of the central block
                mx: 2, // Margin to separate from Logo and Actions
              }}
            >
              {/* SEARCH BAR */}
              <SearchBar scrolled={scrolled} />

              {/* NAV ITEMS */}
              <Stack direction="row" spacing={1} sx={{ ml: 2, flexShrink: 0 }}>
                {mainNavItems.map((item) => (
                  <Button key={item.label} component={RouterLink} to={item.to} sx={navButtonStyle}>
                    {item.label}
                  </Button>
                ))}
              </Stack>
            </Box>

            {/* 3. Right Section: Actions */}
            <Stack direction="row" alignItems="center" spacing={1.5}>
              {/* Language Switcher - Standardized like other icons */}
              <Tooltip title={isLanguage === 'ar' ? t('تغيير للإنجليزية') : t('تغيير للعربية')}>
                <IconButton onClick={handleToggleLanguage} sx={iconButtonStyle}>
                  <LanguageIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              {/* Theme Toggle */}
              <Tooltip title={t('تغيير الوضع')}>
                <IconButton onClick={handleToggleTheme} sx={iconButtonStyle}>
                  {activeMode === 'light' ? (
                    <DarkModeOutlinedIcon fontSize="small" />
                  ) : (
                    <LightModeOutlinedIcon fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>

              {/* Wishlist */}
              <IconButton onClick={() => setWishlistDrawerOpen(true)} sx={iconButtonStyle}>
                <Badge badgeContent={wishlistCount} color="error" variant="dot">
                  <FavoriteIcon fontSize="small" />
                </Badge>
              </IconButton>

              {/* Cart */}
              <IconButton onClick={() => setCartDrawerOpen(true)} sx={iconButtonStyle}>
                <Badge
                  badgeContent={cartItemCount}
                  color="primary"
                  sx={{
                    '& .MuiBadge-badge': {
                      fontWeight: 700,
                      boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
                    },
                  }}
                >
                  <ShoppingBagIcon fontSize="small" />
                </Badge>
              </IconButton>

              {/* User Account - Professional & Clean */}
              {isAuthenticated ? (
                <Box sx={{ ml: 0.5 }}>
                  <Tooltip title={t('الحساب الشخصي')}>
                    <IconButton
                      onClick={handleOpenUserMenu}
                      sx={{
                        p: 0,
                        ml: 1,
                        width: 40,
                        height: 40,
                        transition: 'transform 0.2s',
                        border: `2px solid ${alpha(contentColor, 0.2)}`, // Consistent border
                        '&:hover': {
                          borderColor: theme.palette.primary.main,
                          transform: 'scale(1.05)',
                          boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`, // Subtle glow
                        },
                      }}
                    >
                      <Avatar
                        src={user?.avatar}
                        alt={user?.name}
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: alpha(theme.palette.primary.main, 0.9),
                          color: '#fff',
                          fontSize: '0.9rem',
                          fontWeight: 700,
                        }}
                      >
                        {user?.name?.charAt(0) || 'U'}
                      </Avatar>
                    </IconButton>
                  </Tooltip>

                  <Menu
                    anchorEl={userMenuAnchor}
                    open={Boolean(userMenuAnchor)}
                    onClose={handleCloseUserMenu}
                    TransitionComponent={Zoom}
                    slotProps={{
                      paper: {
                        elevation: 0,
                        sx: {
                          mt: 1.5,
                          minWidth: 260,
                          borderRadius: '24px',
                          overflow: 'visible',
                          filter: 'drop-shadow(0px 20px 60px rgba(0,0,0,0.15))',
                          border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                          bgcolor: theme.palette.background.paper,
                        },
                      },
                    }}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  >
                    <Box sx={{ px: 3, pt: 3, pb: 2, textAlign: 'center' }}>
                      <Avatar
                        src={user?.avatar}
                        alt={user?.name}
                        sx={{
                          width: 60,
                          height: 60,
                          mx: 'auto',
                          mb: 1.5,
                          boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                        }}
                      >
                        {user?.name?.charAt(0)}
                      </Avatar>
                      <Typography variant="subtitle1" fontWeight={800}>
                        {user?.name || t('مستخدم')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {user?.email || ''}
                      </Typography>
                    </Box>
                    <Divider sx={{ borderStyle: 'dashed', my: 1 }} />

                    {[
                      { l: t('لوحة التحكم'), i: <DashboardIcon fontSize="small" />, t: '/admin' },
                      {
                        l: t('طلباتي'),
                        i: <ReceiptLongIcon fontSize="small" />,
                        t: '/account/orders',
                      },
                      {
                        l: t('قائمة الرغبات'),
                        i: <FavoriteIcon fontSize="small" />,
                        t: '/account/wishlist',
                      },
                      {
                        l: t('الإعدادات'),
                        i: <SettingsIcon fontSize="small" />,
                        t: '/account/settings',
                      },
                    ].map((m) => (
                      <MenuItem
                        key={m.l}
                        component={RouterLink}
                        to={m.t}
                        onClick={handleCloseUserMenu}
                        sx={{
                          py: 1.5,
                          px: 2.5,
                          borderRadius: '12px',
                          mx: 1.5,
                          mb: 0.5,
                          transition: 'all 0.2s',
                          '&:hover': {
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                            color: 'primary.main',
                            transform: 'translateX(4px)',
                          },
                        }}
                      >
                        <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>{m.i}</ListItemIcon>
                        <ListItemText
                          primary={m.l}
                          primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }}
                        />
                      </MenuItem>
                    ))}

                    <Divider sx={{ borderStyle: 'dashed', my: 1 }} />
                    <MenuItem
                      onClick={handleLogout}
                      sx={{
                        py: 1.5,
                        px: 2.5,
                        color: 'error.main',
                        borderRadius: '12px',
                        mx: 1.5,
                        mb: 1,
                        '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.05) },
                      }}
                    >
                      <ListItemIcon>
                        <LogoutIcon fontSize="small" color="error" />
                      </ListItemIcon>
                      <ListItemText
                        primary={t('تسجيل الخروج')}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }}
                      />
                    </MenuItem>
                  </Menu>
                </Box>
              ) : (
                <Stack direction="row" spacing={1} sx={{ ml: 1 }}>
                  <Button
                    component={RouterLink}
                    to="/auth/login"
                    sx={{ ...navButtonStyle, display: { xs: 'none', sm: 'flex' } }}
                  >
                    {t('تسجيل الدخول')}
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/auth/register"
                    variant="contained"
                    sx={{
                      borderRadius: '50px',
                      px: 3.5,
                      py: 1,
                      fontWeight: 700,
                      textTransform: 'none',
                      boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.25)}`,
                      display: { xs: 'none', sm: 'flex' },
                      background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: `0 12px 20px ${alpha(theme.palette.primary.main, 0.35)}`,
                      },
                    }}
                  >
                    {t('ابدأ مجاناً')}
                  </Button>
                </Stack>
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Drawers */}
      <CartDrawer open={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
      <WishlistDrawer open={wishlistDrawerOpen} onClose={() => setWishlistDrawerOpen(false)} />

      {/* Modern Mobile Menu */}
      <Backdrop
        open={mobileMenuOpen}
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 2, bgcolor: 'rgba(0,0,0,0.2)' }}
        onClick={() => setMobileMenuOpen(false)}
      >
        <Box
          onClick={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: { xs: '85%', sm: '400px' },
            height: '100%',
            bgcolor: theme.palette.background.paper,
            boxShadow: 24,
            display: 'flex',
            flexDirection: 'column',
            transition: 'transform 0.3s ease-in-out',
            transform: mobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
          }}
        >
          {/* Mobile Menu Header */}
          <Box
            sx={{ p: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Stack direction="row" alignItems="center" spacing={2}>
              <Box sx={logoContainerStyle}>
                <ShoppingBagIcon fontSize="small" />
              </Box>
              <Typography variant="h6" fontWeight={800}>
                KONTAINAR
              </Typography>
            </Stack>
            <IconButton onClick={() => setMobileMenuOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Divider sx={{ borderStyle: 'dashed' }} />

          {/* Mobile Search Bar */}
          <Box sx={{ px: 3, py: 2 }}>
            <SearchBar fullWidth />
          </Box>

          {/* Mobile Menu Links */}
          <Box sx={{ flex: 1, overflowY: 'auto', p: 3 }}>
            <Stack spacing={1}>
              {mainNavItems.map((item) => (
                <Button
                  key={item.label}
                  component={RouterLink}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  fullWidth
                  sx={{
                    justifyContent: 'space-between',
                    py: 2,
                    px: 3,
                    borderRadius: '16px',
                    color: 'text.primary',
                    fontWeight: 600,
                    fontSize: '1rem',
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.05),
                      color: 'primary.main',
                      transform: 'translateX(5px)',
                    },
                  }}
                  endIcon={<ArrowForwardIcon fontSize="small" sx={{ opacity: 0.5 }} />}
                >
                  {item.label}
                </Button>
              ))}
            </Stack>

            {!isAuthenticated && (
              <Box sx={{ mt: 4 }}>
                <Button
                  component={RouterLink}
                  to="/auth/login"
                  fullWidth
                  variant="outlined"
                  sx={{ borderRadius: '12px', py: 1.5, mb: 2, fontWeight: 700 }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('تسجيل الدخول')}
                </Button>
                <Button
                  component={RouterLink}
                  to="/auth/register"
                  fullWidth
                  variant="contained"
                  sx={{ borderRadius: '12px', py: 1.5, fontWeight: 700, boxShadow: 'none' }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('إنشاء حساب جديد')}
                </Button>
              </Box>
            )}
          </Box>

          {/* Mobile Foooter - Lang & Theme */}
          <Box sx={{ p: 3, bgcolor: alpha(theme.palette.divider, 0.05) }}>
            <Stack direction="row" justifyContent="center" spacing={2}>
              <IconButton onClick={handleToggleTheme} sx={iconButtonStyle}>
                {activeMode === 'light' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
              </IconButton>
              <IconButton onClick={handleToggleLanguage} sx={iconButtonStyle}>
                <LanguageIcon />
              </IconButton>
            </Stack>
          </Box>
        </Box>
      </Backdrop>
    </>
  );
};

export default ShopHeader;
