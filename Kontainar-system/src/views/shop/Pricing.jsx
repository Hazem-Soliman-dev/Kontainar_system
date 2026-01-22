import { useState, useEffect, useContext } from 'react';
import shopApi from '../../services/shopApi';
import { CustomizerContext } from '../../context/CustomizerContext';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  Stack,
  useTheme,
  CircularProgress,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

/**
 * Pricing Page
 * صفحة الأسعار (للاشتراكات أو الخدمات)
 */

const Pricing = () => {
  const theme = useTheme();
  const { isLanguage } = useContext(CustomizerContext);
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await shopApi.getPageByType('pricing');
        const payload = response?.data || response;
        setData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to fetch Pricing page', err);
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

  const plans = data?.settings?.plans || [];
  const title = getLoc(data?.title) || t('خطط وعروض حصرية');
  const subtitle = getLoc(data?.content) || t('اختر الباقة التي تناسب احتياجاتك');

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 15, pb: 10 }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="h2" fontWeight={900} sx={{ mb: 2 }}>
            {title}
          </Typography>
          <Typography variant="h6" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>

        {plans.length > 0 ? (
          <Grid container spacing={4} alignItems="center">
            {plans.map((plan, i) => {
              // Handle features which could be array or localized object
              let features = [];
              const rawFeatures = plan.features;
              if (rawFeatures) {
                if (Array.isArray(rawFeatures)) {
                  features = rawFeatures;
                } else {
                  features = rawFeatures[isLanguage] || rawFeatures.ar || rawFeatures.en || [];
                }
              }

              return (
                <Grid size={{ xs: 12, md: 4 }} key={plan.id || i}>
                  <Paper
                    sx={{
                      p: 5,
                      borderRadius: 8,
                      transform: plan.highlighted ? { md: 'scale(1.1)' } : 'none',
                      border: plan.highlighted ? `2px solid ${theme.palette.primary.main}` : 'none',
                      position: 'relative',
                      bgcolor: theme.palette.background.paper,
                      boxShadow: plan.highlighted
                        ? '0 20px 40px rgba(0,0,0,0.1)'
                        : theme.shadows[2],
                      zIndex: plan.highlighted ? 2 : 1,
                    }}
                  >
                    {(plan.highlighted || plan.badge) && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          bgcolor: 'primary.main',
                          color: 'white',
                          px: 3,
                          py: 0.5,
                          borderRadius: 999,
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {getLoc(plan.badge) || t('مميز')}
                      </Box>
                    )}
                    <Typography variant="h5" fontWeight={700} textAlign="center" sx={{ mb: 2 }}>
                      {getLoc(plan.name)}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'baseline',
                        mb: 4,
                      }}
                    >
                      <Typography variant="h3" fontWeight={900}>
                        {getLoc(plan.price)}
                      </Typography>
                      <Typography variant="h6" color="text.secondary">
                        {getLoc(plan.priceNote)}
                      </Typography>
                    </Box>

                    <Stack spacing={2} sx={{ mb: 5 }}>
                      {features.map((f, idx) => (
                        <Stack key={idx} direction="row" alignItems="center" spacing={1.5}>
                          <CheckCircleIcon color="primary" fontSize="small" />
                          <Typography variant="body2">
                            {typeof f === 'string' ? f : getLoc(f)}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>

                    <Button
                      fullWidth
                      variant={plan.highlighted ? 'contained' : 'outlined'}
                      size="large"
                      sx={{ py: 1.5, borderRadius: 4, fontWeight: 700 }}
                    >
                      {t('اشتراك')}
                    </Button>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">{t('لا توجد خطط متاحة حالياً.')}</Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default Pricing;
