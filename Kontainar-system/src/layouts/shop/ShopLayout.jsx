import { Outlet, useLocation } from 'react-router-dom';
import { Box, useTheme } from '@mui/material';
import ShopHeader from './ShopHeader.jsx';
import ShopFooter from './ShopFooter.jsx';
import ScrollToTop from '../../components/shop/ScrollToTop.jsx';
import ScrollManager from '../../components/shared/ScrollManager.jsx';
import { ShopContextProvider } from '../../context/ShopContext';
import ShopThemeProvider from './ShopThemeProvider';
import ShopCustomizer from './ShopCustomizer';

/**
 * ShopLayout
 * الواجهة الرئيسية العامة للمتجر (Front Store)
 * هذه هي الواجهة التي تظهر على المسار `/` لزوار الموقع.
 */

const ShopLayout = () => {
  // We move the theme connection inside the inner component or access it where needed.
  // However, since we are wrapping this component itself with the provider,
  // the code utilizing `useTheme` *immediately* might strictly need to be a child.
  // BUT: ShopLayout uses useTheme() for background color.
  // If we wrap it inside itself, the useTheme here will pick up the *parent* theme (if any) or default.
  // To ensure it picks up the ShopTheme, we should extract the content to a sub-component OR
  // wrap the router outlet in the App entry point.
  // Given the constraints, let's create a wrapper component inside this file for the content.

  return (
    <ShopContextProvider>
      <ShopThemeProvider>
        <ShopLayoutContent />
        <ShopCustomizer />
      </ShopThemeProvider>
    </ShopContextProvider>
  );
};

const ShopLayoutContent = () => {
  const theme = useTheme();
  const location = useLocation();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: theme.palette.mode === 'dark' ? '#050816' : '#f5f7fb',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* ======= Top App Bar / Header ======= */}
      <ShopHeader />

      {/* ======= Page Content ======= */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          // Add top padding for non-home pages to prevent header overlap
          pt: location.pathname === '/' ? 0 : { xs: '80px', md: '88px' },
        }}
      >
        <Outlet />
      </Box>

      {/* ======= Footer ======= */}
      <ShopFooter />

      {/* ======= Scroll to Top Button ======= */}
      <ScrollToTop />

      {/* ======= Scroll on Navigation Logic ======= */}
      <ScrollManager />
    </Box>
  );
};

export default ShopLayout;
