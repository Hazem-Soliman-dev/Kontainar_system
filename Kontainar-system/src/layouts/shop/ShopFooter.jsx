import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Stack,
  Typography,
  Grid,
  IconButton,
  useTheme,
  alpha,
  TextField,
  Button,
  InputAdornment,
} from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SendIcon from '@mui/icons-material/Send';

/**
 * ShopFooter
 * فوتر احترافي بتصميم "World Class" مع خلفية ديناميكية
 */

const ShopFooter = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { t } = useTranslation();

  const socialLinks = [
    { icon: <FacebookIcon />, label: 'Facebook', href: '#' },
    { icon: <TwitterIcon />, label: 'Twitter', href: '#' },
    { icon: <InstagramIcon />, label: 'Instagram', href: '#' },
    { icon: <LinkedInIcon />, label: 'LinkedIn', href: '#' },
  ];

  const linksCol1 = [
    { label: t('الرئيسية'), to: '/' },
    { label: t('المنتجات'), to: '/products' },
    { label: t('من نحن'), to: '/about' },
    { label: t('المدونة'), to: '/blog' },
  ];

  const linksCol2 = [
    { label: t('اتصل بنا'), to: '/contact' },
    { label: t('الأسئلة الشائعة'), to: '/faq' },
    { label: t('السياسات'), to: '/policies' },
    { label: t('الوظائف'), to: '/careers' },
  ];

  const linksCol3 = [
    { label: t('كن بائعاً'), to: '/become-seller' },
    { label: t('كن مورداً'), to: '/become-supplier' },
    { label: t('معرض الأعمال'), to: '/portfolio' },
    { label: t('خطط الأسعار'), to: '/pricing' },
    { label: t('عروض قادمة'), to: '/upcoming-offers' },
  ];

  /**
   * Helper Component for CSS Logos
   * Renders professional looking logos using CSS/SVG
   */
  const BrandBadge = ({ type }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const BadgeBase = ({ children, sx }) => (
      <Box
        sx={{
          height: 35,
          width: 100, // Fixed width for consistency
          px: 1.5,
          borderRadius: 1,
          border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
          bgcolor: isDark ? alpha('#fff', 0.05) : '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          '&:hover': {
            borderColor: theme.palette.primary.main,
            transform: 'translateY(-2px)',
            boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
          },
          ...sx,
        }}
      >
        {children}
      </Box>
    );

    switch (type) {
      case 'visa':
        return (
          <BadgeBase>
            <Typography
              sx={{
                fontWeight: 900,
                fontStyle: 'italic',
                color: '#1a1f71', // Visa Blue
                letterSpacing: -1,
                fontSize: '1rem',
                lineHeight: 1,
              }}
            >
              VISA
            </Typography>
          </BadgeBase>
        );
      case 'mastercard':
        return (
          <BadgeBase>
            <Stack direction="row">
              <Box
                sx={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  bgcolor: '#EB001B',
                  opacity: 0.8,
                }}
              />
              <Box
                sx={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  bgcolor: '#F79E1B',
                  ml: -0.8,
                  opacity: 0.8,
                }}
              />
            </Stack>
          </BadgeBase>
        );
      case 'mada':
        return (
          <BadgeBase>
            <Typography
              sx={{ fontWeight: 800, color: '#005b6e', fontSize: '0.9rem', letterSpacing: 1 }}
            >
              mada
            </Typography>
          </BadgeBase>
        );
      case 'apple_pay':
        return (
          <BadgeBase>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <svg width="12" height="14" viewBox="0 0 384 512" fill={isDark ? '#fff' : '#000'}>
                <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5c0 66.2 23.9 122.2 70.7 186.3 26.8 36.8 56.8 77.2 92.8 77.2 29.2 0 38.3-21.6 77.9-21.6 39.5 0 49.6 22.4 82 20.8 28.3-1.4 69.3-51.5 82.2-70l-2.2-1.3c-23.7-10.7-39.2-34.9-39.8-63.5zM255 86.8c16.3-19.1 27.2-46.7 23.5-74.8-23 .9-51.3 15.6-67.4 34.8-13.8 16.3-25.3 43.1-22 70.9 26.6 2.3 54.2-12 65.9-30.9z" />
              </svg>
              <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', lineHeight: 1 }}>
                Pay
              </Typography>
            </Stack>
          </BadgeBase>
        );
      case 'stc_pay':
        return (
          <BadgeBase>
            <Typography
              sx={{ fontWeight: 800, color: '#4f008c', fontSize: '0.8rem', lineHeight: 1 }}
            >
              stc<span style={{ color: '#ff375e' }}>pay</span>
            </Typography>
          </BadgeBase>
        );
      case 'tamara':
        return (
          <BadgeBase
            sx={{ bgcolor: isDark ? alpha('#d3b573', 0.1) : '#fff5e6', borderColor: '#d3b573' }}
          >
            <Typography sx={{ fontWeight: 800, color: '#d3b573', fontSize: '0.8rem' }}>
              tamara
            </Typography>
          </BadgeBase>
        );
      case 'tabby':
        return (
          <BadgeBase
            sx={{ bgcolor: isDark ? alpha('#3CF296', 0.1) : '#ebfef5', borderColor: '#3CF296' }}
          >
            <Typography sx={{ fontWeight: 800, color: '#00cc6a', fontSize: '0.8rem' }}>
              tabby
            </Typography>
          </BadgeBase>
        );
      case 'cod':
        return (
          <BadgeBase>
            <Typography
              sx={{ fontWeight: 700, fontSize: '0.65rem', textAlign: 'center', lineHeight: 1.1 }}
            >
              CASH ON
              <br />
              DELIVERY
            </Typography>
          </BadgeBase>
        );
      default:
        return null;
    }
  };

  return (
    <Box
      component="footer"
      sx={{
        position: 'relative',
        bgcolor: isDark ? '#050511' : '#f0f3f7',
        color: theme.palette.text.primary,
        pt: 10,
        pb: 5,
        mt: 'auto',
        overflow: 'hidden',
      }}
    >
      {/* Decorative Background Elements */}
      <Box
        sx={{
          position: 'absolute',
          top: -100,
          right: -100,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(29, 78, 216, 0.15) 0%, rgba(0,0,0,0) 70%)'
            : 'radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, rgba(255,255,255,0) 70%)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: -100,
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(236, 72, 153, 0.1) 0%, rgba(0,0,0,0) 70%)'
            : 'radial-gradient(circle, rgba(236, 72, 153, 0.05) 0%, rgba(255,255,255,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 2 }}>
        {/* Newsletter Section - Integrated into Footer */}
        <Box
          sx={{
            mb: 10,
            p: { xs: 4, md: 6 },
            borderRadius: 4,
            background: isDark
              ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
              : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: `1px solid ${alpha(theme.palette.divider, isDark ? 0.1 : 0.6)}`,
            boxShadow: isDark ? 'none' : '0 10px 30px rgba(0,0,0,0.05)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <Grid container alignItems="center" spacing={4}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Typography variant="h4" fontWeight={800} gutterBottom>
                {t('اشترك في نشرتنا البريدية')}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600 }}>
                {t(
                  'احصل على أحدث العروض والمنتجات الحصرية مباشرة في بريدك الوارد. لا تفوت فرصة التوفير!',
                )}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Stack direction="row" spacing={2}>
                <TextField
                  fullWidth
                  placeholder={t('أدخل بريدك الإلكتروني')}
                  variant="outlined"
                  sx={{
                    bgcolor: isDark ? alpha('#000', 0.2) : '#fff',
                    borderRadius: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      height: 56,
                      '& fieldset': { borderColor: alpha(theme.palette.divider, 0.2) },
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<SendIcon sx={{ direction: 'ltr' }} />}
                  sx={{
                    px: 4,
                    height: 56,
                    borderRadius: 2,
                    fontWeight: 700,
                    boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)',
                  }}
                >
                  {t('اشتراك')}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Box>

        <Grid container spacing={8}>
          {/* Brand Info & Contact */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Stack spacing={4}>
              <Box>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 900,
                    fontFamily: "'Outfit', sans-serif",
                    letterSpacing: -1,
                    background: theme.palette.primary.main,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    color: theme.palette.primary.main,
                    display: 'inline-block',
                    mb: 2,
                  }}
                >
                  KONTAINAR
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ lineHeight: 1.8, maxWidth: 400, mb: 3 }}
                >
                  {t(
                    'منصة التجارة الإلكترونية الرائدة التي تجمع بين الفخامة والتقنية. نلتزم بتقديم تجربة تسوق لا تضاهى مع ضمان جودة المنتجات وسرعة التوصيل.',
                  )}
                </Typography>

                {/* Contact Info Moved Here */}
                <Stack spacing={2}>
                  {[
                    {
                      icon: <LocationOnIcon fontSize="small" />,
                      text: t('الرياض، المملكة العربية السعودية - شارع التخصصي'),
                    },
                    { icon: <EmailIcon fontSize="small" />, text: 'info@kontainar.com' },
                    { icon: <PhoneIcon fontSize="small" />, text: '9200 12345' },
                  ].map((item, i) => (
                    <Stack key={i} direction="row" spacing={1.5} alignItems="center">
                      <Box sx={{ color: 'primary.main', display: 'flex' }}>{item.icon}</Box>
                      <Typography variant="body2" color="text.secondary" fontWeight={500}>
                        {item.text}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>

              <Stack direction="row" spacing={1.5}>
                {socialLinks.map((social, index) => (
                  <IconButton
                    key={index}
                    component="a"
                    href={social.href}
                    target="_blank"
                    sx={{
                      bgcolor: isDark ? alpha('#fff', 0.05) : '#fff',
                      color: theme.palette.text.secondary,
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        bgcolor: theme.palette.primary.main,
                        color: '#fff',
                        transform: 'translateY(-4px)',
                        boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.3)}`,
                        borderColor: 'transparent',
                      },
                    }}
                  >
                    {social.icon}
                  </IconButton>
                ))}
              </Stack>
            </Stack>
          </Grid>

          {/* Links Columns */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Grid container spacing={2}>
              {/* Col 1 */}
              <Grid size={{ xs: 6, sm: 4 }}>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>
                  {t('استكشف')}
                </Typography>
                <Stack spacing={1.5}>
                  {linksCol1.map((link, i) => (
                    <Typography
                      key={i}
                      component={RouterLink}
                      to={link.to}
                      sx={{
                        textDecoration: 'none',
                        color: 'text.secondary',
                        fontSize: '0.95rem',
                        transition: '0.2s',
                        '&:hover': { color: 'primary.main', transform: 'translateX(-4px)' },
                      }}
                    >
                      {link.label}
                    </Typography>
                  ))}
                </Stack>
              </Grid>

              {/* Col 2 */}
              <Grid size={{ xs: 6, sm: 4 }}>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>
                  {t('روابط سريعة')}
                </Typography>
                <Stack spacing={1.5}>
                  {linksCol2.map((link, i) => (
                    <Typography
                      key={i}
                      component={RouterLink}
                      to={link.to}
                      sx={{
                        textDecoration: 'none',
                        color: 'text.secondary',
                        fontSize: '0.95rem',
                        transition: '0.2s',
                        '&:hover': { color: 'primary.main', transform: 'translateX(-4px)' },
                      }}
                    >
                      {link.label}
                    </Typography>
                  ))}
                </Stack>
              </Grid>

              {/* Col 3 - Business */}
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 3 }}>
                  {t('أعمال وعروض')}
                </Typography>
                <Stack spacing={1.5}>
                  {linksCol3.map((link, i) => (
                    <Typography
                      key={i}
                      component={RouterLink}
                      to={link.to}
                      sx={{
                        textDecoration: 'none',
                        color: 'text.secondary',
                        fontSize: '0.95rem',
                        transition: '0.2s',
                        '&:hover': { color: 'primary.main', transform: 'translateX(-4px)' },
                      }}
                    >
                      {link.label}
                    </Typography>
                  ))}
                </Stack>
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        {/* Partners & Methods Section (Centered) */}
        <Box
          sx={{
            py: 4,
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            mb: 4,
          }}
        >
          <Stack spacing={4} alignItems="center">
            {/* Payment Methods */}
            <Stack spacing={2} alignItems="center">
              <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                {t('طرق الدفع المدعومة')}
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1.5} justifyContent="center">
                {[
                  'visa',
                  'mastercard',
                  'mada',
                  'apple_pay',
                  'stc_pay',
                  'tamara',
                  'tabby',
                  'cod',
                ].map((type) => (
                  <BrandBadge key={type} type={type} />
                ))}
              </Stack>
            </Stack>

            {/* Shipping Partners */}
            <Stack spacing={2} alignItems="center">
              <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                {t('شركاء الشحن')}
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1.5} justifyContent="center">
                {['smsa', 'aramex', 'redbox'].map((name) => (
                  <Box
                    key={name}
                    sx={{
                      px: 2,
                      py: 1,
                      minWidth: 80,
                      borderRadius: 1,
                      border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                      bgcolor: isDark ? alpha('#fff', 0.05) : '#fff',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      letterSpacing: 1,
                      color: 'text.secondary',
                      cursor: 'pointer',
                      transition: '0.3s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      '&:hover': {
                        borderColor: theme.palette.primary.main,
                        color: 'primary.main',
                        transform: 'translateY(-2px)',
                        boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
                      },
                    }}
                  >
                    {name}
                  </Box>
                ))}
              </Stack>
            </Stack>
          </Stack>
        </Box>

        {/* Bottom Bar */}
        <Stack
          direction={{ xs: 'column-reverse', md: 'row' }}
          justifyContent="space-between"
          alignItems="center"
          spacing={2}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign={{ xs: 'center', md: 'left' }}
          >
            © {new Date().getFullYear()} <span style={{ fontWeight: 800 }}>KONTAINAR</span>.{' '}
            {t('جميع الحقوق محفوظة لدى شركة كونتينار.')}
          </Typography>

          <Stack direction="row" spacing={3}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
            >
              {t('الشروط والأحكام')}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
            >
              {t('سياسة الخصوصية')}
            </Typography>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};

export default ShopFooter;
