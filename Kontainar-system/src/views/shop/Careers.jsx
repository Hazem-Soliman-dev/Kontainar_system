import { useState, useEffect } from 'react';
import shopApi from '../../services/shopApi';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  Chip,
  Stack,
  useTheme,
  alpha,
  CircularProgress,
  Alert,
} from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import { useTranslation } from 'react-i18next';

/**
 * Careers Page
 * صفحة الوظائف بتصميم عصري
 */

import { CustomizerContext } from '../../context/CustomizerContext';
import { useContext } from 'react';

const Careers = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isLanguage } = useContext(CustomizerContext);
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const response = await shopApi.getPageByType('careers');
        const payload = response?.data || response;
        setPageData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to fetch careers page', err);
        setError(t('تعذر تحميل الوظائف المتاحة حالياً.'));
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [t]);

  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  const title = getLoc(pageData?.title) || t('ابني مستقبلك معنا');
  const content =
    getLoc(pageData?.content) ||
    t('نبحث دائماً عن المواهب الاستثنائية التي تشاركنا شغفنا بالابتكار والتميز.');
  const jobs = pageData?.settings?.jobs || [];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 10 }}>
      {/* Header */}
      <Box
        sx={{
          py: 15,
          bgcolor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100',
          textAlign: 'center',
          px: 2,
        }}
      >
        <Container maxWidth="md">
          <Typography variant="overline" color="primary" fontWeight={800} letterSpacing={2}>
            {t('انضم إلينا')}
          </Typography>
          <Typography variant="h1" fontWeight={900} sx={{ mb: 3 }}>
            {title}
          </Typography>
          <Typography variant="h5" color="text.secondary" fontWeight={300}>
            {content}
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: -8 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 4 }}>
            {error}
          </Alert>
        ) : jobs.length === 0 ? (
          <Alert severity="info" sx={{ mb: 4 }}>
            {t('لا توجد وظائف شاغرة حالياً. تابعنا لاحقاً!')}
          </Alert>
        ) : (
          <Grid container spacing={3}>
            {jobs.map((job, index) => (
              <Grid size={{ xs: 12 }} key={job.id || index}>
                <Paper
                  sx={{
                    p: 4,
                    borderRadius: 4,
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    alignItems: { xs: 'flex-start', md: 'center' },
                    justifyContent: 'space-between',
                    gap: 3,
                    transition: 'all 0.3s',
                    '&:hover': { transform: 'translateY(-4px)', boxShadow: theme.shadows[6] },
                  }}
                >
                  <Box>
                    <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
                      {/* Render tags if available */}
                      {job.tags &&
                        job.tags.map((tag, i) => (
                          <Chip
                            key={i}
                            label={tag}
                            size="small"
                            color="primary"
                            sx={{ borderRadius: 1 }}
                          />
                        ))}
                    </Stack>
                    <Typography variant="h5" fontWeight={800} sx={{ mb: 1 }}>
                      {getLoc(job.title)}
                    </Typography>
                    <Stack direction="row" spacing={3} color="text.secondary">
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <WorkOutlineIcon fontSize="small" />
                        <Typography variant="body2">
                          {getLoc(job.type) || t('دوام كامل')}
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <LocationOnOutlinedIcon fontSize="small" />
                        <Typography variant="body2">
                          {getLoc(job.location) || t('الرياض')}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Box>
                  <Button
                    variant="outlined"
                    size="large"
                    sx={{ borderRadius: 999, px: 4, minWidth: 150 }}
                  >
                    {t('تقديم الآن')}
                  </Button>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Culture Section */}
        <Box sx={{ mt: 15, textAlign: 'center' }}>
          <Typography variant="h3" fontWeight={800} sx={{ mb: 6 }}>
            {t('لماذا العمل معنا؟')}
          </Typography>
          <Grid container spacing={4}>
            {[
              { title: t('بيئة عمل مرنة'), desc: t('نؤمن بالعمل الذكي وليس الشاق فقط.') },
              { title: t('تطور مستمر'), desc: t('ميزانية سنوية مخصصة لتدريب وتطوير الموظفين.') },
              { title: t('تأمين طبي شامل'), desc: t('لك ولعائلتك، لأن صحتكم تهمنا.') },
            ].map((benefit, i) => (
              <Grid size={{ xs: 12, md: 4 }} key={i}>
                <Paper
                  sx={{
                    p: 4,
                    height: '100%',
                    borderRadius: 4,
                    bgcolor: alpha(theme.palette.background.paper, 0.5),
                  }}
                >
                  <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
                    {benefit.title}
                  </Typography>
                  <Typography color="text.secondary">{benefit.desc}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
};

export default Careers;
