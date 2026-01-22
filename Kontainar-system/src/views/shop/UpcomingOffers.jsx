import { useState, useEffect, useContext } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Stack,
  CircularProgress,
  Alert,
  useTheme,
} from '@mui/material';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import shopApi from '../../services/shopApi';
import { CustomizerContext } from '../../context/CustomizerContext';
import { useTranslation } from 'react-i18next'; // Added import

/**
 * صفحة "العروض القادمة" العامة للمتجر
 * متصلة بنظام ERP لإدارة المحتوى
 */

const UpcomingOffersPage = () => {
  const theme = useTheme();
  const { isLanguage } = useContext(CustomizerContext);
  const { t } = useTranslation(); // Hook initialization
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await shopApi.getPageByType('upcoming-offers');
        const payload = response?.data || response;
        setPageData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to fetch upcoming offers', err);
        setError(t('حدث خطأ أثناء تحميل الصفحة'));
        setPageData(null);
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
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}
      >
        <CircularProgress />
      </Box>
    );
  }

  const title = getLoc(pageData?.title);
  const description = getLoc(pageData?.content);
  const offers = pageData?.settings?.offers || [];

  return (
    <Box
      sx={{
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'radial-gradient(circle at top, #020617 0, #020617 45%, #000 100%)'
            : 'radial-gradient(circle at top, #e0f2fe 0, #f9fafb 40%, #ffffff 100%)',
        py: 6,
        minHeight: '80vh',
      }}
    >
      <Container maxWidth="xl">
        <Stack spacing={1.5} mb={4}>
          <Stack direction="row" spacing={1} alignItems="center">
            <LocalOfferIcon color="primary" />
            {title && (
              <Typography variant="h4" sx={{ fontWeight: 800 }}>
                {title}
              </Typography>
            )}
          </Stack>
          {description && (
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 680 }}>
              {description}
            </Typography>
          )}
        </Stack>

        {offers.length > 0 ? (
          <Grid container spacing={3}>
            {offers.map((offer, index) => {
              const offerTitle = getLoc(offer.title);
              const offerPeriod = getLoc(offer.period);
              const offerType = getLoc(offer.type);
              const offerHighlight = getLoc(offer.highlight);

              if (!offerTitle) return null;

              return (
                <Grid key={offer.id || index} size={{ xs: 12, md: 4 }}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      height: '100%',
                      boxShadow: '0 16px 40px rgba(15,23,42,0.12)',
                      transition: 'transform 0.3s',
                      '&:hover': { transform: 'translateY(-5px)' },
                    }}
                  >
                    <CardContent>
                      <Stack spacing={1.5}>
                        {offerType && (
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                              icon={<LocalOfferIcon sx={{ fontSize: 16 }} />}
                              label={offerType}
                              size="small"
                              sx={{ borderRadius: 999 }}
                              color="primary"
                              variant="outlined"
                            />
                          </Stack>
                        )}
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {offerTitle}
                        </Typography>
                        {offerPeriod && (
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {offerPeriod}
                            </Typography>
                          </Stack>
                        )}
                        {offerHighlight && (
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {offerHighlight}
                          </Typography>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        ) : (
          <Alert severity="info" sx={{ mt: 2 }}>
            {t('لا توجد عروض متاحة حالياً. تابعنا لاحقاً!')}
          </Alert>
        )}
      </Container>
    </Box>
  );
};

export default UpcomingOffersPage;
