import { useState, useEffect, useContext } from 'react';
import shopApi from '../../services/shopApi';
import { CustomizerContext } from '../../context/CustomizerContext';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Typography,
  Paper,
  Divider,
  Stack,
  useTheme,
  alpha,
  CircularProgress,
} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import PrivacyTipIcon from '@mui/icons-material/PrivacyTip';
import DescriptionIcon from '@mui/icons-material/Description';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentIcon from '@mui/icons-material/Payment';
import CookieIcon from '@mui/icons-material/Cookie';

/**
 * Policies Page
 * صفحة السياسات والشروط
 */

const Policies = () => {
  const theme = useTheme();
  const { isLanguage } = useContext(CustomizerContext);
  const { t } = useTranslation();
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await shopApi.getPageByType('policies');
        const payload = response?.data || response;
        setPageData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to fetch policies', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, []);

  // Helper to get localized string reliably
  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'privacy':
        return <PrivacyTipIcon color="primary" />;
      case 'terms':
        return <DescriptionIcon color="primary" />;
      case 'cookies':
        return <CookieIcon color="primary" />;
      case 'shipping':
        return <LocalShippingIcon color="primary" />;
      case 'payment':
        return <PaymentIcon color="primary" />;
      default:
        return <GavelIcon color="primary" />;
    }
  };

  const Section = ({ title, content, icon }) => (
    <Box sx={{ mb: 6 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
        {icon && getIcon(icon)}
        <Typography variant="h5" fontWeight={800}>
          {getLoc(title)}
        </Typography>
      </Stack>
      <Typography
        variant="body1"
        color="text.secondary"
        lineHeight={1.8}
        sx={{ fontSize: '1.05rem', whiteSpace: 'pre-wrap' }}
      >
        {getLoc(content)}
      </Typography>
    </Box>
  );

  if (loading) {
    return (
      <Box
        sx={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Fallback static policies if API returns empty (optional, depending on requirement.
  // User wants NO static data, so maybe just show "No policies found" or rely on API being populated)
  // But for now, to avoid broken UI if API is empty, we might keep fallback or just render empty.
  // Given user instruction, we should assume API will provide data.

  const policies = pageData?.settings?.policies || [];
  const pageTitle = getLoc(pageData?.title) || t('السياسات والشروط');
  const pageContent = getLoc(pageData?.content);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 15, pb: 10 }}>
      <Container maxWidth="md">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, md: 8 },
            borderRadius: 6,
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            bgcolor:
              theme.palette.mode === 'dark' ? alpha(theme.palette.background.paper, 0.6) : '#fff',
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            sx={{ mb: 4, pb: 4, borderBottom: `1px solid ${theme.palette.divider}` }}
          >
            <GavelIcon fontSize="large" color="primary" />
            <Box>
              <Typography variant="h3" fontWeight={900}>
                {pageTitle}
              </Typography>
              {pageContent && (
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                  {pageContent}
                </Typography>
              )}
            </Box>
          </Stack>

          {policies.length > 0 ? (
            policies.map((policy, index) => (
              <Section
                key={index}
                title={policy.title}
                content={policy.description}
                icon={policy.icon}
              />
            ))
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">{t('لا توجد سياسات متاحة حالياً.')}</Typography>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
};

export default Policies;
