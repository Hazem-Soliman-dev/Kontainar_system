import RTL from './layouts/shared/customizer/RTL.jsx';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { RouterProvider } from 'react-router-dom';
import { ThemeSettings } from './theme/Theme.jsx';
import router from './routes/MainRouter.jsx';
import { CustomizerContext } from './context/CustomizerContext.jsx';
import { ProductProvider } from './context/EcommerceContext/index.jsx';
import { useContext, useEffect } from 'react';
import NotificationSetup from './components/common/NotificationSetup.jsx';

function App() {
  const theme = ThemeSettings();
  const { activeDir } = useContext(CustomizerContext);

  useEffect(() => {
    // Prevent scrolling from changing number inputs
    const handleWheel = (event) => {
      if (document.activeElement.type === 'number') {
        document.activeElement.blur();
      }
    };

    // Add event listener with passive: false to allow preventDefault if needed (though we just blur here)
    document.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      document.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <RTL direction={activeDir}>
        <CssBaseline />
        <ProductProvider>
          <div style={{ position: 'relative', zIndex: 9999 }}>
            {/* Dynamic Import or standard import if possible, but standard is better */}
          </div>
          <RouterProvider
            router={router}
            // future={{
            //   v7_startTransition: true,
            //   v7_relativeSplatPath: true,
            // }}
          />
          <NotificationSetup />
        </ProductProvider>
      </RTL>
    </ThemeProvider>
  );
}

export default App;
