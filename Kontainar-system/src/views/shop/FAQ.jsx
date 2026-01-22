import { useState, useEffect, useContext } from 'react';
import shopApi from '../../services/shopApi';
import { CustomizerContext } from '../../context/CustomizerContext';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  InputAdornment,
  useTheme,
  alpha,
  CircularProgress,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SearchIcon from '@mui/icons-material/Search';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

/**
 * FAQ Page
 * صفحة الأسئلة الشائعة بتصميم أكورديون حديث
 */

const FAQ = () => {
  const theme = useTheme();
  const { isLanguage } = useContext(CustomizerContext);
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [pageData, setPageData] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);

  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const response = await shopApi.getPageByType('faq');
        const payload = response?.data || response;
        const pageInfo = payload?.page || payload;

        setPageData(pageInfo);

        // Extract FAQs from settings
        const faqList = pageInfo?.settings?.faqs || [];
        setFaqs(Array.isArray(faqList) ? faqList : []);
      } catch (err) {
        console.error('Failed to fetch FAQs', err);
        setFaqs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  const filteredFaqs = faqs.filter((f) => {
    const q = getLoc(f.q || f.question).toLowerCase();
    const a = getLoc(f.a || f.answer).toLowerCase();
    const s = search.toLowerCase();
    return q.includes(s) || a.includes(s);
  });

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

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 15, pb: 10 }}>
      <Container maxWidth="md">
        <Box sx={{ textAlign: 'center', mb: 8 }}>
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
            <HelpOutlineIcon fontSize="large" />
          </Box>
          <Typography variant="h2" fontWeight={900} sx={{ mb: 2 }}>
            {getLoc(pageData?.title) || t('الأسئلة الشائعة')}
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 5 }}>
            {getLoc(pageData?.content) || t('إجابات سريعة لأكثر الأسئلة تكراراً')}
          </Typography>

          <TextField
            fullWidth
            placeholder={t('ابحث عن سؤال...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              maxWidth: 600,
              '& .MuiOutlinedInput-root': { borderRadius: 999, bgcolor: 'background.paper', pl: 3 },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => (
              <Accordion
                key={faq.id || index}
                disableGutters
                elevation={0}
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  '&:before': { display: 'none' },
                  bgcolor: 'background.paper',
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 3, py: 1 }}>
                  <Typography variant="h6" fontWeight={700}>
                    {getLoc(faq.q || faq.question)}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 3, pb: 3, pt: 0 }}>
                  <Typography variant="body1" color="text.secondary" lineHeight={1.8}>
                    {getLoc(faq.a || faq.answer)}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">{t('لا توجد أسئلة شائعة حالياً.')}</Typography>
            </Box>
          )}
        </Box>
      </Container>
    </Box>
  );
};

export default FAQ;
