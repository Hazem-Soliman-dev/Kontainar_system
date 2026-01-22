import { useState, useEffect } from 'react';
import shopApi from '../../services/shopApi';
import {
  Box,
  Container,
  Grid,
  Typography,
  TextField,
  Button,
  Stack,
  Paper,
  useTheme,
  alpha,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SendIcon from '@mui/icons-material/Send';

/**
 * Contact Page
 * صفحة اتصل بنا بتصميم عصري (Dynamic from CMS)
 */

const Contact = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', subject: '', message: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await shopApi.getPageByType('contact');
        const payload = response?.data || response;
        setPageData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to load contact page', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async () => {
    if (!formState.name || !formState.email || !formState.message) {
      setSnackbar({ open: true, message: t('يرجى ملء جميع الحقول المطلوبة'), severity: 'warning' });
      return;
    }
    setSubmitting(true);
    try {
      await shopApi.contactUs(formState);
      setSnackbar({ open: true, message: t('تم إرسال رسالتك بنجاح'), severity: 'success' });
      setFormState({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setSnackbar({
        open: true,
        message: t('حدث خطأ في الإرسال. حاول مرة أخرى.'),
        severity: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };

  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj.ar || obj.en || '';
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

  const contactInfo = [
    {
      icon: <EmailIcon fontSize="large" />,
      title: t('البريد الإلكتروني'),
      value: pageData?.settings?.contactInfo?.email || 'support@kontainar.com',
      desc: t('نرد خلال 24 ساعة'),
    },
    {
      icon: <PhoneIcon fontSize="large" />,
      title: t('الهاتف'),
      value: pageData?.settings?.contactInfo?.phone || '9200 12345',
      desc: pageData?.settings?.contactInfo?.workingHours || t('من الأحد للخميس (9ص - 5م)'),
    },
    {
      icon: <LocationOnIcon fontSize="large" />,
      title: t('الموقع'),
      value: pageData?.settings?.contactInfo?.address || 'الرياض، المملكة العربية السعودية',
      desc: t('المكتب الرئيسي'),
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 15, pb: 10 }}>
      {/* Header */}
      <Container maxWidth="lg" sx={{ textAlign: 'center', mb: 8 }}>
        <Typography
          variant="h1"
          fontWeight={900}
          sx={{
            mb: 2,
            background: theme.palette.primary.main,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'inline-block',
          }}
        >
          {getLoc(pageData?.title) || t('تواصل معنا')}
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          {getLoc(pageData?.content) ||
            t('نحن هنا لمساعدتك. إذا كان لديك أي استفسار أو اقتراح، لا تتردد في التواصل معنا.')}
        </Typography>
      </Container>

      <Container maxWidth="xl">
        <Grid container spacing={4}>
          {/* Contact Cards */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={3}>
              {contactInfo.map((item, index) => (
                <Paper
                  key={index}
                  sx={{
                    p: 4,
                    borderRadius: 4,
                    bgcolor: alpha(theme.palette.background.paper, 0.6),
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    transition: 'transform 0.3s',
                    '&:hover': { transform: 'scale(1.02)', borderColor: 'primary.main' },
                  }}
                >
                  <Box sx={{ color: 'primary.main', mb: 2 }}>{item.icon}</Box>
                  <Typography variant="h6" fontWeight={700}>
                    {item.title}
                  </Typography>
                  <Typography variant="body1" fontWeight={500} sx={{ mt: 1 }}>
                    {item.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {item.desc}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          </Grid>

          {/* Form Section */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper
              sx={{
                p: { xs: 3, md: 6 },
                borderRadius: 6,
                bgcolor: 'background.paper',
                boxShadow: theme.shadows[4],
              }}
            >
              <Typography variant="h4" fontWeight={800} sx={{ mb: 1 }}>
                {getLoc(pageData?.settings?.formTitle) || t('أرسل لنا رسالة')}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                {getLoc(pageData?.settings?.formDescription) || ''}
              </Typography>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label={t('الاسم الكامل')}
                    variant="outlined"
                    name="name"
                    value={formState.name}
                    onChange={handleChange}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label={t('البريد الإلكتروني')}
                    variant="outlined"
                    name="email"
                    value={formState.email}
                    onChange={handleChange}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={t('الموضوع')}
                    variant="outlined"
                    name="subject"
                    value={formState.subject}
                    onChange={handleChange}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={t('الرسالة')}
                    multiline
                    rows={6}
                    variant="outlined"
                    name="message"
                    value={formState.message}
                    onChange={handleChange}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={
                      submitting ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <SendIcon sx={{ ml: 1, transform: 'rotate(180deg)' }} />
                      )
                    }
                    disabled={submitting}
                    onClick={handleSubmit}
                    sx={{
                      borderRadius: 999,
                      px: 6,
                      py: 1.5,
                      fontWeight: 700,
                      fontSize: '1.1rem',
                      boxShadow: theme.shadows[4],
                    }}
                  >
                    {submitting ? t('جاري الإرسال...') : t('إرسال الرسالة')}
                  </Button>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Contact;
