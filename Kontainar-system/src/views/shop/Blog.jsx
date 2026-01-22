import { useState, useEffect } from 'react';
import shopApi from '../../services/shopApi';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Stack,
  useTheme,
  Button,
  TextField,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchIcon from '@mui/icons-material/Search';
import { useTranslation } from 'react-i18next'; // Added import

/**
 * Blog Page
 * صفحة المدونة بتصميم تحريري (Editorial Design)
 */

import { CustomizerContext } from '../../context/CustomizerContext';
import { useContext } from 'react';

const Blog = () => {
  const theme = useTheme();
  const { t } = useTranslation(); // Hook initialization
  const { isLanguage } = useContext(CustomizerContext);
  const [pageData, setPageData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [loading, setLoading] = useState(true);

  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await shopApi.getPageByType('blog');
        const payload = response?.data || response;
        const pageInfo = payload?.page || payload;
        setPageData(pageInfo);

        const postsData = pageInfo?.settings?.posts || [];

        if (postsData && postsData.length > 0) {
          // Assuming API returns array of posts. Pick first as featured.
          setFeaturedPost(postsData[0]);
          setPosts(postsData.slice(1));
        } else {
          setFeaturedPost(null);
          setPosts([]);
        }
      } catch (err) {
        console.error('Failed to fetch blog posts', err);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 10 }}>
      <Container maxWidth="xl">
        {/* Header & Search */}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 8, gap: 4, pt: { xs: 4, md: 8 } }}
        >
          <Box>
            <Typography variant="h3" color="primary" fontWeight={700}>
              {getLoc(pageData?.title) || t('المدونة')}
            </Typography>
            <Typography variant="h6" fontWeight={500} letterSpacing={2} mt={3}>
              {getLoc(pageData?.content) || t('أحدث المقالات')}
            </Typography>
          </Box>
          <TextField
            placeholder={t('ابحث في المقالات...')}
            sx={{
              minWidth: 300,
              '& .MuiOutlinedInput-root': { borderRadius: 999, bgcolor: 'background.paper' },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Stack>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* Featured Post */}
            {featuredPost ? (
              <Card
                sx={{
                  mb: 8,
                  borderRadius: 8,
                  overflow: 'hidden',
                  position: 'relative',
                  height: { xs: 500, md: 600 },
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  boxShadow: theme.shadows[8],
                  '&:hover .featured-img': { transform: 'scale(1.05)' },
                }}
              >
                <Box
                  className="featured-img"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `url(${
                      featuredPost.image ||
                      'https://images.unsplash.com/photo-1499750310159-529800cf2c5a?auto=format&fit=crop&w=1920&q=80'
                    })`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
                  }}
                />

                <Box sx={{ position: 'relative', p: { xs: 4, md: 8 }, zIndex: 1 }}>
                  <Chip
                    label={getLoc(featuredPost.category) || t('عام')}
                    color="primary"
                    sx={{ mb: 2, fontWeight: 700 }}
                  />
                  <Typography
                    variant="h3"
                    color="white"
                    fontWeight={900}
                    sx={{ mb: 2, fontSize: { xs: '2rem', md: '3.5rem' } }}
                  >
                    {getLoc(featuredPost.title)}
                  </Typography>
                  <Typography variant="h6" color="grey.300" sx={{ mb: 3, fontWeight: 300 }}>
                    {getLoc(featuredPost.excerpt || featuredPost.description)}
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={3}>
                    <Stack direction="row" alignItems="center" spacing={1} color="grey.400">
                      <CalendarTodayIcon fontSize="small" />
                      <Typography variant="body2">{featuredPost.date || t('اليوم')}</Typography>
                    </Stack>
                    <Button variant="text" sx={{ color: 'white' }} endIcon={<ArrowForwardIcon />}>
                      {t('اقرأ المزيد')}
                    </Button>
                  </Stack>
                </Box>
              </Card>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="text.secondary">
                  {t('لا توجد مقالات مميزة حالياً.')}
                </Typography>
              </Box>
            )}

            {/* Recent Posts Grid */}
            <Typography variant="h4" fontWeight={800} sx={{ mb: 4 }}>
              {t('أحدث التدوينات')}
            </Typography>
            {posts.length > 0 ? (
              <Grid container spacing={4}>
                {posts.map((post, index) => (
                  <Grid size={{ xs: 12, md: 4 }} key={post.id || index}>
                    <Card
                      sx={{
                        height: '100%',
                        borderRadius: 6,
                        bgcolor: 'background.paper',
                        overflow: 'hidden',
                        boxShadow: 'none',
                        transition: 'all 0.3s',
                        '&:hover': { transform: 'translateY(-8px)', boxShadow: theme.shadows[4] },
                      }}
                    >
                      <CardMedia
                        component="img"
                        height="280"
                        image={
                          post.image ||
                          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'
                        }
                        alt={getLoc(post.title)}
                      />
                      <CardContent sx={{ p: 4 }}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          mb={2}
                        >
                          <Typography variant="caption" color="primary" fontWeight={700}>
                            {getLoc(post.category) || t('عام')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {post.date || ''}
                          </Typography>
                        </Stack>
                        <Typography variant="h5" fontWeight={800} sx={{ mb: 1, lineHeight: 1.4 }}>
                          {getLoc(post.title)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                          {getLoc(post.excerpt || post.description) || ''}
                        </Typography>
                        <Button
                          size="small"
                          endIcon={<ArrowForwardIcon sx={{ transform: 'rotate(180deg)' }} />}
                        >
                          {t('قراءة المقال')}
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary">
                  {t('لا توجد تدوينات أخرى حالياً.')}
                </Typography>
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
};

export default Blog;
