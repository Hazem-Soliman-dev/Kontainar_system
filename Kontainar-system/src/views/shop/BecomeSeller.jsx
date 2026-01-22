import { useState, useEffect } from 'react';
import shopApi from '../../services/shopApi';
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Paper,
  useTheme,
  CircularProgress,
} from '@mui/material';
import StartIcon from '@mui/icons-material/PlayCircleOutline';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import { useTranslation } from 'react-i18next';

/**
 * Become Seller Page
 * صفحة هبوط "كن بائعاً"
 */

import { CustomizerContext } from '../../context/CustomizerContext';
import { useContext } from 'react';

const BecomeSeller = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isLanguage } = useContext(CustomizerContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await shopApi.getPageByType('become-seller');
        const payload = response?.data || response;
        setData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to fetch Become Seller page', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, []);

  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  if (loading) {
    return (
      <Box
        sx={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      >
        <CircularProgress />
      </Box>
    );
  }

  const title = getLoc(data?.title) || t('ابدأ رحلة نجاحك في عالم التجارة الإلكترونية');
  const content =
    getLoc(data?.content) ||
    t(
      'انضم إلى آلاف البائعين الذين يحققون نمواً استثنائياً. منصة متكاملة تمنحك كل ما تحتاجه للنجاح.',
    );

  // Handle steps: checks if 'settings.steps' is localized object or array
  let steps = [];
  const stepsData = data?.settings?.steps;
  if (stepsData) {
    if (Array.isArray(stepsData)) {
      steps = stepsData;
    } else {
      // localized object { ar: [], en: [] }
      steps = stepsData[isLanguage] || stepsData.ar || stepsData.en || [];
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Hero */}
      <Box
        sx={{
          pt: 20,
          pb: 15,
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <ChipStyled label={t('للتجار وأصحاب الأعمال')} />
              <Typography variant="h2" fontWeight={900} sx={{ mb: 3, lineHeight: 1.2 }}>
                {title}
              </Typography>
              <Typography
                variant="h5"
                sx={{ mb: 5, opacity: 0.8, lineHeight: 1.6, fontWeight: 300 }}
              >
                {content}
              </Typography>
              <Button
                variant="contained"
                size="large"
                color="primary"
                startIcon={<RocketLaunchIcon />}
                sx={{ py: 2, px: 5, borderRadius: 999, fontSize: '1.2rem', fontWeight: 800 }}
                onClick={() =>
                  document.getElementById('register-form')?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                {t('افتح متجرك الآن - مجاناً')}
              </Button>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                component="img"
                src="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=800&q=80"
                sx={{ width: '100%', borderRadius: 8, boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Steps Section (Dynamic from CMS) */}
      {steps.length > 0 && (
        <Container maxWidth="lg" sx={{ py: 15 }}>
          <Typography variant="h3" fontWeight={800} textAlign="center" sx={{ mb: 8 }}>
            {t('خطوات الانضمام')}
          </Typography>
          <Grid container spacing={4} justifyContent="center">
            {steps.map((step, i) => (
              <Grid size={{ xs: 12, md: 4 }} key={i}>
                <Paper
                  sx={{
                    p: 4,
                    height: '100%',
                    borderRadius: 6,
                    textAlign: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography
                    variant="h1"
                    sx={{
                      position: 'absolute',
                      top: -20,
                      right: -20,
                      opacity: 0.1,
                      fontWeight: 900,
                      fontSize: '8rem',
                    }}
                  >
                    {i + 1}
                  </Typography>
                  <Box sx={{ position: 'relative', zIndex: 1 }}>
                    <StartIcon sx={{ fontSize: 50, color: 'primary.main', mb: 2 }} />
                    <Typography variant="h6" fontWeight={700} lineHeight={1.6}>
                      {typeof step === 'string' ? step : getLoc(step)}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      )}

      {/* Registration Section (Form Title/Desc from CMS) */}
      <Box
        id="register-form"
        sx={{ bgcolor: 'secondary.main', py: 10, color: 'white', textAlign: 'center' }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" fontWeight={900} sx={{ mb: 2 }}>
            {getLoc(data?.settings?.formTitle) || t('جاهز للبداية؟')}
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            {getLoc(data?.settings?.formDescription) || t('سجل كبائع الآن وابدأ رحلة تجارتك')}
          </Typography>
          <Button
            variant="contained"
            size="large"
            sx={{
              py: 2,
              px: 6,
              bgcolor: 'white',
              color: 'secondary.main',
              borderRadius: 999,
              fontWeight: 800,
              '&:hover': { bgcolor: 'grey.100' },
            }}
            onClick={() => shopApi.requestBecomeSeller({})} // Simple trigger for now
          >
            {t('تقديم طلب الانضمام')}
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

const ChipStyled = ({ label }) => (
  <Box
    sx={{
      display: 'inline-block',
      bgcolor: 'rgba(255,255,255,0.1)',
      color: '#4ade80',
      px: 2,
      py: 1,
      borderRadius: 999,
      fontWeight: 700,
      mb: 3,
      border: '1px solid rgba(74, 222, 128, 0.3)',
    }}
  >
    {label}
  </Box>
);

export default BecomeSeller;
