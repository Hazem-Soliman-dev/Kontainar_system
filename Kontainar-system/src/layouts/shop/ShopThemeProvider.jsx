import React, { useContext, useMemo } from 'react';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';
import { CustomizerContext } from '../../context/CustomizerContext';
import { ShopContext } from '../../context/ShopContext';
import * as locales from '@mui/material/locale';
import _ from 'lodash';
import { baseDarkTheme, baselightTheme } from '../../theme/DefaultColors';
import { shadows, darkshadows } from '../../theme/Shadows';

const ShopThemeProvider = ({ children }) => {
  const { activeDir, activeMode, isBorderRadius, isLanguage } = useContext(CustomizerContext);
  const { shopFont, shopPrimaryColor, shopHeadingColor, shopProductTitleColor, shopPriceColor } =
    useContext(ShopContext);

  const theme = useMemo(() => {
    const defaultTheme = activeMode === 'dark' ? baseDarkTheme : baselightTheme;
    const defaultShadow = activeMode === 'dark' ? darkshadows : shadows;

    // Base overrides
    const baseOverrides = {
      direction: activeDir,
      shape: {
        borderRadius: isBorderRadius,
      },
      shadows: defaultShadow,
      typography: {
        fontFamily: shopFont,
        h1: { fontFamily: shopFont },
        h2: { fontFamily: shopFont },
        h3: { fontFamily: shopFont },
        h4: { fontFamily: shopFont },
        h5: { fontFamily: shopFont },
        h6: { fontFamily: shopFont },
        subtitle1: { fontFamily: shopFont },
        subtitle2: { fontFamily: shopFont },
        body1: { fontFamily: shopFont },
        body2: { fontFamily: shopFont },
        button: { fontFamily: shopFont },
      },
      palette: {
        mode: activeMode,
        primary: {
          main: shopPrimaryColor,
        },
        text: {
          primary: activeMode === 'dark' ? '#EAEFF4' : shopHeadingColor, // Respect dark mode specific text colors if needed, or override globally
        },
        // Custom palette extensions
        shop: {
          heading: shopHeadingColor,
          productTitle: shopProductTitleColor,
          price: shopPriceColor,
        },
      },
    };

    // Create the theme
    const _theme = createTheme(
      // We manually merge the "base" default variables with our overrides
      _.merge({}, defaultTheme, baseOverrides, locales[isLanguage]),
    );

    // Inject shadows if merge failed to handle array correctly
    _theme.shadows = defaultShadow;

    return _theme;
  }, [
    activeDir,
    activeMode,
    isBorderRadius,
    isLanguage,
    shopFont,
    shopPrimaryColor,
    shopHeadingColor,
    shopProductTitleColor,
    shopPriceColor,
  ]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};

export default ShopThemeProvider;
