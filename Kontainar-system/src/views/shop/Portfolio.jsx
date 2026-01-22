import { useState, useEffect, useContext } from 'react';
import shopApi from '../../services/shopApi';
import { CustomizerContext } from '../../context/CustomizerContext';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  Chip,
  Tab,
  Tabs,
  CircularProgress,
  useTheme,
} from '@mui/material';

/**
 * Portfolio Page
 * معرض الأعمال
 */

const Portfolio = () => {
  const theme = useTheme();
  const { isLanguage } = useContext(CustomizerContext);
  const { t } = useTranslation();
  const [tab, setTab] = useState(0);

  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper to get localized string reliably
  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const response = await shopApi.getPageByType('portfolio');
        const payload = response?.data || response;
        setPageData(payload?.page || payload);
      } catch (err) {
        console.error('Failed to fetch portfolio', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  const projects = pageData?.settings?.projects || [];
  const categories = [t('الكل'), ...new Set(projects.map((p) => getLoc(p.sector) || t('أخرى')))];

  const filteredProjects =
    tab === 0 || categories[tab] === t('الكل')
      ? projects
      : projects.filter((p) => (getLoc(p.sector) || t('أخرى')) === categories[tab]);

  const title = getLoc(pageData?.title) || t('معرض أعمالنا');
  const content =
    getLoc(pageData?.content) ||
    t('جولة بصرية في أبرز المشاريع التي قمنا بتنفيذها لعملائنا المميزين.');

  if (loading) {
    return (
      <Box
        sx={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 15, pb: 10 }}>
      {/* ... keeping header ... */}
      <Container maxWidth="xl">
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="h2" fontWeight={900} sx={{ mb: 2 }}>
            {title}
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
            {content}
          </Typography>
        </Box>

        {projects.length > 0 ? (
          <>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              centered
              sx={{ mb: 6, '& .MuiTab-root': { fontSize: '1.1rem', fontWeight: 700 } }}
            >
              {categories.map((c, i) => (
                <Tab key={i} label={c} />
              ))}
            </Tabs>

            <Grid container spacing={3}>
              {filteredProjects.map((project, index) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={project.id || index}>
                  <Card
                    sx={{
                      borderRadius: 6,
                      overflow: 'hidden',
                      position: 'relative',
                      height: 350,
                      cursor: 'pointer',
                      '&:hover .overlay': { opacity: 1 },
                      '&:hover .img': { transform: 'scale(1.1)' },
                    }}
                  >
                    <CardMedia
                      className="img"
                      component="img"
                      image={
                        project.image ||
                        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80'
                      }
                      sx={{ height: '100%', width: '100%', objectFit: 'cover', transition: '0.6s' }}
                    />
                    <Box
                      className="overlay"
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        bgcolor: 'rgba(0,0,0,0.7)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0,
                        transition: '0.3s',
                        p: 3,
                        textAlign: 'center',
                      }}
                    >
                      <Chip
                        label={getLoc(project.sector) || t('أخرى')}
                        color="primary"
                        size="small"
                        sx={{ mb: 2 }}
                      />
                      <Typography variant="h5" color="white" fontWeight={700} gutterBottom>
                        {getLoc(project.name)}
                      </Typography>
                      {project.description && (
                        <Typography variant="body2" color="rgba(255,255,255,0.8)">
                          {getLoc(project.description)}
                        </Typography>
                      )}
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="text.secondary">
              {t('لا توجد مشاريع متاحة حالياً.')}
            </Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default Portfolio;
