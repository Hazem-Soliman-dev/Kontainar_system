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
import HandshakeIcon from '@mui/icons-material/Handshake';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { useTranslation } from 'react-i18next';

/**
 * Become Supplier Page
 * صفحة هبوط "كن مورداً"
 */

import { CustomizerContext } from '../../context/CustomizerContext';
import { useContext } from 'react';

const BecomeSupplier = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isLanguage } = useContext(CustomizerContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await shopApi.getPageByType('become-supplier');
        const payload = response?.data || response;
        setData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to fetch Become Supplier page', err);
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

  const title = getLoc(data?.title) || t('وسع شبكة توزيعك وكن شريكاً استراتيجياً');
  const content =
    getLoc(data?.content) ||
    t(
      'منصتنا تربطك مباشرة بآلاف تجار التجزئة. قم بتوريد منتجاتك بالجملة وقم بإدارة عقودك وعملياتك بكفاءة.',
    );

  // Use 'points' from CMS settings
  let points = [];
  const pointsData = data?.settings?.points;
  if (pointsData) {
    if (Array.isArray(pointsData)) {
      points = pointsData;
    } else {
      // localized object { ar: [], en: [] }
      points = pointsData[isLanguage] || pointsData.ar || pointsData.en || [];
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Hero */}
      <Box
        sx={{
          pt: 20,
          pb: 15,
          background: 'linear-gradient(135deg, #0f172a 0%, #334155 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <ChipStyled label={t('للمصانع والموردين الكبار')} />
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
                color="secondary"
                startIcon={<HandshakeIcon />}
                sx={{ py: 2, px: 5, borderRadius: 999, fontSize: '1.2rem', fontWeight: 800 }}
                onClick={() =>
                  document.getElementById('register-form')?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                {t('انضم كمورد معتمد')}
              </Button>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                component="img"
                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80"
                sx={{ width: '100%', borderRadius: 8, boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Points Section (Dynamic from CMS) */}
      {points.length > 0 && (
        <Container maxWidth="lg" sx={{ py: 15 }}>
          <Typography variant="h3" fontWeight={800} textAlign="center" sx={{ mb: 8 }}>
            {t('مزايا الموردين')}
          </Typography>
          <Grid container spacing={4}>
            {points.map((point, i) => (
              <Grid size={{ xs: 12, md: 6 }} key={i}>
                <Paper
                  sx={{
                    p: 4,
                    height: '100%',
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: '0.3s',
                    '&:hover': { transform: 'translateX(-5px)', borderColor: 'secondary.main' },
                  }}
                >
                  <VerifiedUserIcon color="secondary" fontSize="large" />
                  <Typography variant="h6" fontWeight={700}>
                    {typeof point === 'string' ? point : getLoc(point)}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      )}

      {/* Registration Section (Form Title/Desc from CMS) */}
      <Box
        id="register-form"
        sx={{ bgcolor: 'secondary.dark', py: 10, color: 'white', textAlign: 'center' }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" fontWeight={900} sx={{ mb: 2 }}>
            {getLoc(data?.settings?.formTitle) || t('انضم لشبكة الموردين')}
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            {getLoc(data?.settings?.formDescription) ||
              t('ابدأ بتوريد منتجاتك لأكبر شبكة تجار في المنطقة')}
          </Typography>
          <Button
            variant="contained"
            size="large"
            color="secondary"
            sx={{
              py: 2,
              px: 6,
              borderRadius: 999,
              fontWeight: 800,
            }}
            onClick={() => shopApi.requestBecomeSupplier({})}
          >
            {t('تسجيل كمورد')}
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
      color: '#f48fb1',
      px: 2,
      py: 1,
      borderRadius: 999,
      fontWeight: 700,
      mb: 3,
      border: '1px solid rgba(244, 143, 177, 0.3)',
    }}
  >
    {label}
  </Box>
);

export default BecomeSupplier;
