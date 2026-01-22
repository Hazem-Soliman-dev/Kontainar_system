import { useState, useEffect } from 'react';
import shopApi from '../../services/shopApi';
import {
  Box,
  Container,
  Typography,
  Grid,
  Stack,
  useTheme,
  CircularProgress,
  Paper,
  alpha,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import VerifiedIcon from '@mui/icons-material/Verified';
import GroupsIcon from '@mui/icons-material/Groups';
import HandshakeIcon from '@mui/icons-material/Handshake';

/**
 * About Page
 * صفحة من نحن بتصميم قصصي جذاب (Storytelling)
 */

const About = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await shopApi.getAbout();
        const payload = response?.data || response;
        setData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to fetch About data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Helper to get localized string reliably
  const getLoc = (obj) => obj?.ar || obj?.en || '';

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          pt: 10,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Use data from API
  const title = getLoc(data?.title);
  const content = getLoc(data?.content);

  // Ensure stats is always an array
  const stats = Array.isArray(data?.settings?.stats) ? data?.settings?.stats : [];

  const vision = getLoc(data?.settings?.vision);
  const mission = getLoc(data?.settings?.mission);
  const values = getLoc(data?.settings?.values);

  const isLight = theme.palette.mode === 'light';

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Hero Section */}
      <Box
        sx={{
          position: 'relative',
          height: '100vh', // Reduced slightly for better proportions
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          bgcolor: isLight ? 'grey.100' : 'common.black',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            opacity: isLight ? 0.3 : 0.6,
            backgroundImage:
              'url(https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            filter: isLight ? 'none' : 'grayscale(30%)',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: isLight
              ? 'linear-gradient(to top, #f3f4f6 0%, transparent 100%)'
              : 'linear-gradient(to top, #0f172a 0%, transparent 100%)',
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <Stack spacing={4} alignItems="center">
            <Typography
              variant="overline"
              sx={{
                color: isLight ? 'primary.main' : 'primary.light',
                letterSpacing: 4,
                fontWeight: 700,
                textTransform: 'uppercase',
                bgcolor: isLight ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.1)',
                px: 2,
                py: 1,
                borderRadius: 2,
                backdropFilter: 'blur(4px)',
                boxShadow: isLight ? '0 4px 10px rgba(0,0,0,0.05)' : 'none',
              }}
            >
              {t('من نحن')}
            </Typography>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '3.5rem', md: '6rem' },
                fontWeight: 900,
                color: isLight ? 'text.primary' : 'common.white',
                lineHeight: 1.1,
                textShadow: isLight ? 'none' : '0 10px 30px rgba(0,0,0,0.5)',
              }}
            >
              {title || t('قصتنا')}
            </Typography>
            <Typography
              variant="h5"
              sx={{
                color: isLight ? 'text.secondary' : 'grey.300',
                maxWidth: 800,
                mx: 'auto',
                lineHeight: 1.8,
                fontWeight: 300,
                fontSize: { xs: '1.1rem', md: '1.4rem' },
              }}
            >
              {content}
            </Typography>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 15 }}>
        {/* Statistics Section - Floating Cards */}
        {stats.length > 0 && (
          <Box sx={{ mt: -20, mb: 15, position: 'relative', zIndex: 10 }}>
            <Grid container spacing={4} justifyContent="center">
              {stats.map((stat, i) => (
                <Grid size={{ xs: 12, md: 4 }} key={i}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 4,
                      textAlign: 'center',
                      borderRadius: 4,
                      height: '100%',
                      bgcolor: 'background.paper',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                      border: `1px solid ${theme.palette.divider}`,
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-10px)',
                        boxShadow: '0 30px 60px rgba(0,0,0,0.15)',
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'inline-flex',
                        p: 2,
                        borderRadius: '50%',
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: 'primary.main',
                        mb: 2,
                      }}
                    >
                      {i === 0 ? (
                        <GroupsIcon fontSize="large" />
                      ) : i === 1 ? (
                        <VerifiedIcon fontSize="large" />
                      ) : (
                        <HandshakeIcon fontSize="large" />
                      )}
                    </Box>
                    <Typography variant="h2" fontWeight={800} color="primary.main" gutterBottom>
                      {getLoc(stat.value)}
                    </Typography>
                    <Typography variant="h6" color="text.secondary" fontWeight={600}>
                      {getLoc(stat.label)}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Vision & Mission - Split Layout */}
        <Stack spacing={15}>
          {/* Vision */}
          {vision && (
            <Grid container spacing={8} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <Box
                  component="img"
                  src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80"
                  sx={{
                    width: '100%',
                    borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
                    boxShadow: theme.shadows[20],
                    transform: 'rotate(-2deg)',
                    transition: 'all 0.5s ease',
                    '&:hover': {
                      transform: 'rotate(0deg) scale(1.02)',
                      borderRadius: 8,
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="overline" color="primary" fontWeight={700}>
                  {t('رؤيتنا للمستقبل')}
                </Typography>
                <Typography variant="h3" fontWeight={800} sx={{ mb: 4, mt: 1 }}>
                  {t('طموح بلا حدود')}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ color: 'text.secondary', fontSize: '1.2rem', lineHeight: 2 }}
                >
                  {vision}
                </Typography>
              </Grid>
            </Grid>
          )}

          {/* Mission & Values */}
          {(mission || values) && (
            <Grid
              container
              spacing={8}
              alignItems="center"
              direction={{ xs: 'column-reverse', md: 'row' }}
            >
              <Grid size={{ xs: 12, md: 6 }}>
                <Stack spacing={6}>
                  {mission && (
                    <Box>
                      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                        <Box
                          sx={{ width: 8, height: 40, bgcolor: 'secondary.main', borderRadius: 4 }}
                        />
                        <Typography variant="h4" fontWeight={800}>
                          {t('رسالتنا')}
                        </Typography>
                      </Stack>
                      <Typography
                        variant="body1"
                        sx={{ color: 'text.secondary', fontSize: '1.1rem', lineHeight: 1.8, pl: 3 }}
                      >
                        {mission}
                      </Typography>
                    </Box>
                  )}

                  {values && (
                    <Box>
                      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                        <Box
                          sx={{ width: 8, height: 40, bgcolor: 'primary.main', borderRadius: 4 }}
                        />
                        <Typography variant="h4" fontWeight={800}>
                          {t('قيمنا الجوهرية')}
                        </Typography>
                      </Stack>
                      <Typography
                        variant="body1"
                        sx={{ color: 'text.secondary', fontSize: '1.1rem', lineHeight: 1.8, pl: 3 }}
                      >
                        {values}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    position: 'relative',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: -40,
                      right: -40,
                      width: '100%',
                      height: '100%',
                      bgcolor: alpha(theme.palette.secondary.main, 0.1),
                      borderRadius: 8,
                      zIndex: 0,
                    },
                  }}
                >
                  <Box
                    component="img"
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                    sx={{
                      width: '100%',
                      borderRadius: 8,
                      boxShadow: theme.shadows[10],
                      position: 'relative',
                      zIndex: 1,
                    }}
                  />
                </Box>
              </Grid>
            </Grid>
          )}
        </Stack>
      </Container>
    </Box>
  );
};

export default About;
