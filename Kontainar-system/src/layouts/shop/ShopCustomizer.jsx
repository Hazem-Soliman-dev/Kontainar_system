import { useState, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IconX,
  IconSettings,
  IconCheck,
  IconPalette,
  IconTypography,
  IconLanguage,
  IconSun,
  IconMoon,
  IconDeviceDesktopAnalytics,
} from '@tabler/icons-react';
import {
  Fab,
  Drawer,
  Divider,
  styled,
  IconButton,
  Typography,
  Tooltip,
  Stack,
  Box,
  Button,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
} from '@mui/material';
import Scrollbar from 'src/components/custom-scroll/Scrollbar';
import { CustomizerContext } from 'src/context/CustomizerContext';
import { ShopContext } from 'src/context/ShopContext';
import { useNavigate } from 'react-router-dom';

const SidebarWidth = '320px';

const ShopCustomizer = () => {
  const { t } = useTranslation();
  const [showDrawer, setShowDrawer] = useState(false);
  const navigate = useNavigate();

  // System Context (Mode, Dir)
  const { activeDir, setActiveDir, activeMode, setActiveMode, isLanguage, setIsLanguage } =
    useContext(CustomizerContext);

  // Shop Context (Shop specific styles)
  const {
    shopFont,
    setShopFont,
    shopPrimaryColor,
    setShopPrimaryColor,
    shopHeadingColor,
    setShopHeadingColor,
    shopProductTitleColor,
    setShopProductTitleColor,
    shopPriceColor,
    setShopPriceColor,
  } = useContext(ShopContext);

  const StyledBox = styled(Box)(({ theme }) => ({
    boxShadow: theme.shadows[8],
    padding: '20px',
    cursor: 'pointer',
    justifyContent: 'center',
    display: 'flex',
    transition: '0.1s ease-in',
    border: '1px solid rgba(145, 158, 171, 0.12)',
    '&:hover': {
      transform: 'scale(1.05)',
    },
  }));

  const fonts = [
    { name: 'Cairo', value: 'Cairo' },
    { name: 'Tajawal', value: 'Tajawal' },
    { name: 'Roboto', value: 'Roboto' },
    { name: 'Inter', value: 'Inter' },
    { name: 'Almarai', value: 'Almarai' },
  ];

  // Predefined colors for quick selection
  const quickColors = [
    { color: '#5D87FF', name: 'Blue' },
    { color: '#0074BA', name: 'Aqua' },
    { color: '#763EBD', name: 'Purple' },
    { color: '#0A7EA4', name: 'Green' },
    { color: '#FA896B', name: 'Orange' },
    { color: '#2A3547', name: 'Dark' },
    { color: '#ffffff', name: 'White' },
    { color: '#FF0000', name: 'Red' },
  ];

  const handleLanguageChange = (lang) => {
    if (lang === 'ar') {
      setIsLanguage('arEG');
      setActiveDir('rtl');
    } else {
      setIsLanguage('enUS');
      setActiveDir('ltr');
    }
  };

  const ColorPickerSection = ({ label, colorValue, setColorValue }) => (
    <Box mb={3}>
      <Typography variant="subtitle2" gutterBottom>
        {label}
      </Typography>
      <Stack direction="row" gap={1} flexWrap="wrap" mb={2}>
        {quickColors.map((c) => (
          <Tooltip title={c.name} key={c.name}>
            <Box
              sx={{
                width: 24,
                height: 24,
                bgcolor: c.color,
                borderRadius: '50%',
                cursor: 'pointer',
                border: '1px solid rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onClick={() => setColorValue(c.color)}
            >
              {colorValue === c.color && (
                <IconCheck size="14" color={c.color === '#ffffff' ? 'black' : 'white'} />
              )}
            </Box>
          </Tooltip>
        ))}
      </Stack>
      <Stack direction="row" alignItems="center" gap={1}>
        <input
          type="color"
          value={colorValue}
          onChange={(e) => setColorValue(e.target.value)}
          style={{
            cursor: 'pointer',
            border: 'none',
            width: '40px',
            height: '40px',
            padding: 0,
            backgroundColor: 'transparent',
          }}
        />
        <Typography variant="caption" color="textSecondary">
          {colorValue}
        </Typography>
      </Stack>
    </Box>
  );

  return (
    <div>
      {/* Settings Button */}
      <Tooltip title={t('تخصيص')}>
        <Fab
          color="primary"
          onClick={() => setShowDrawer(true)}
          sx={{ position: 'fixed', right: '20px', bottom: '20px', zIndex: 9999 }}
        >
          <IconSettings />
        </Fab>
      </Tooltip>

      <Drawer
        anchor="right"
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
        PaperProps={{ sx: { width: SidebarWidth } }}
      >
        <Box p={2} display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" fontWeight="600">
            {t('تخصيص المتجر')}
          </Typography>
          <IconButton onClick={() => setShowDrawer(false)}>
            <IconX />
          </IconButton>
        </Box>
        <Divider />

        <Scrollbar sx={{ height: 'calc(100vh - 64px)' }}>
          <Box p={3}>
            {/* --- System Link --- */}
            <Button
              variant="outlined"
              color="primary"
              fullWidth
              startIcon={<IconDeviceDesktopAnalytics />}
              onClick={() => (window.location.href = '/admin')}
              sx={{ mb: 4 }}
            >
              {t('لوحة التحكم')}
            </Button>

            <Divider sx={{ mb: 3 }} />

            {/* --- Mode & Language --- */}
            <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
              <IconSun size="20" /> {t('الإعدادات العامة')}
            </Typography>
            <Stack direction="row" gap={2} mb={4}>
              <StyledBox
                onClick={() => setActiveMode(activeMode === 'light' ? 'dark' : 'light')}
                sx={{ flex: 1, flexDirection: 'column', alignItems: 'center' }}
              >
                {activeMode === 'light' ? <IconMoon /> : <IconSun />}
                <Typography variant="caption" mt={1}>
                  {activeMode === 'light' ? t('غامق') : t('فاتح')}
                </Typography>
              </StyledBox>
              <StyledBox
                onClick={() => handleLanguageChange(activeDir === 'rtl' ? 'en' : 'ar')}
                sx={{ flex: 1, flexDirection: 'column', alignItems: 'center' }}
              >
                <IconLanguage />
                <Typography variant="caption" mt={1}>
                  {activeDir === 'rtl' ? 'English' : 'عربي'}
                </Typography>
              </StyledBox>
            </Stack>

            <Divider sx={{ mb: 3 }} />

            {/* --- Typography --- */}
            <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
              <IconTypography size="20" /> {t('الخط')}
            </Typography>
            <FormControl fullWidth size="small" sx={{ mb: 4 }}>
              <InputLabel>{t('نوع الخط')}</InputLabel>
              <Select
                value={shopFont}
                label={t('نوع الخط')}
                onChange={(e) => setShopFont(e.target.value)}
              >
                {fonts.map((f) => (
                  <MenuItem key={f.value} value={f.value} sx={{ fontFamily: f.value }}>
                    {f.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Divider sx={{ mb: 3 }} />

            {/* --- Colors --- */}
            <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
              <IconPalette size="20" /> {t('الألوان')}
            </Typography>

            <ColorPickerSection
              label={t('اللون الرئيسي')}
              colorValue={shopPrimaryColor}
              setColorValue={setShopPrimaryColor}
            />
            <ColorPickerSection
              label={t('العنوان')}
              colorValue={shopHeadingColor}
              setColorValue={setShopHeadingColor}
            />
            <ColorPickerSection
              label={t('عنوان المنتج')}
              colorValue={shopProductTitleColor}
              setColorValue={setShopProductTitleColor}
            />
            <ColorPickerSection
              label={t('السعر')}
              colorValue={shopPriceColor}
              setColorValue={setShopPriceColor}
            />
          </Box>
        </Scrollbar>
      </Drawer>
    </div>
  );
};

export default ShopCustomizer;
