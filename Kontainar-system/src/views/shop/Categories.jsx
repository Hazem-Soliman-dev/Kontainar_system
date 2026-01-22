import { useState, useEffect, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Skeleton,
  Stack,
  useTheme,
  Alert,
  Button,
  Pagination,
  Select,
  MenuItem,
  Paper,
  alpha,
  FormControl,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { CustomizerContext } from '../../context/CustomizerContext';
import { getApiBaseUrl } from '../../utils/apiConfig';

/**
 * Categories Page
 * صفحة تصفح الفئات بتصميم Masonry عالمي
 */

const API_BASE_URL = getApiBaseUrl();

const Categories = () => {
  const theme = useTheme();
  const { isLanguage } = useContext(CustomizerContext);
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination State
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Helper to get localized string
  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);
        const baseUrl = API_BASE_URL.replace(/\/+$/, '');
        const endpoint = '/v1/shop/categories';

        // Build query string
        const params = new URLSearchParams();
        const storeTypeId = searchParams.get('store_type_id');
        if (storeTypeId) {
          params.append('store_type_id', storeTypeId);
        }

        const queryString = params.toString();
        const url = `${baseUrl}${endpoint}${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, {
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        });

        if (!response.ok) throw new Error('فشل تحميل البيانات');

        const data = await response.json();
        const categoriesData = data.data || data || [];

        // Simple transformation
        const transformedCategories = categoriesData.map((cat) => ({
          id: cat.id,
          name: getLoc(cat.name),
          slug: cat.slug || '',
          image: cat.image || '',
          productCount:
            cat.products_count ||
            cat.productsCount ||
            cat.product_count ||
            (cat.products ? cat.products.length : 0),
          description: getLoc(cat.description),
        }));

        setCategories(transformedCategories);
      } catch (err) {
        setError(err.message || 'حدث خطأ في تحميل الفئات');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [searchParams]);

  // Calculate paginated categories
  const paginatedCategories = categories.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const totalPages = Math.ceil(categories.length / itemsPerPage);

  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 10 }}>
      {/* Hero Section */}
      <Box
        sx={{
          pt: 20,
          pb: 10,
          px: 2,
          background:
            theme.palette.mode === 'dark'
              ? 'linear-gradient(180deg, rgba(2,6,23,1) 0%, rgba(15,23,42,1) 100%)'
              : 'linear-gradient(180deg, rgba(239,246,255,1) 0%, rgba(255,255,255,1) 100%)',
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="overline" color="primary" letterSpacing={4} fontWeight={800}>
            {t('مجموعاتنا')}
          </Typography>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.5rem', md: '4rem' },
              fontWeight: 900,
              mb: 3,
              mt: 1,
              background:
                theme.palette.mode === 'dark'
                  ? 'linear-gradient(to right, #fff, #94a3b8)'
                  : 'linear-gradient(to right, #0f172a, #334155)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {t('استكشف الفئات المميزة')}
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ fontWeight: 300, maxWidth: 600, mx: 'auto', lineHeight: 1.8 }}
          >
            {t(
              'اكتشف تشكيلاتنا الواسعة من المنتجات المختارة بعناية لتناسب جميع احتياجاتك، بجودة عالية وتصاميم عصرية.',
            )}
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="xl">
        {/* Filter / Sort Bar */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 6, mt: 2, flexWrap: 'wrap', gap: 2 }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography variant="h6" fontWeight={700}>
              {categories.length} {t('فئة')}
            </Typography>
            <Button startIcon={<FilterListIcon />} color="inherit" sx={{ fontWeight: 600 }}>
              {t('تصفية وترتيب')}
            </Button>
          </Stack>

          {/* Items Per Page Selector */}
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body2" color="text.secondary">
              {t('عرض:')}
            </Typography>
            <FormControl size="small">
              <Select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(e.target.value);
                  setPage(1); // Reset to first page
                }}
                sx={{ borderRadius: 2, minWidth: 80, bgcolor: 'background.paper' }}
              >
                {[20, 40, 60, 80, 100, 120].map((num) => (
                  <MenuItem key={num} value={num}>
                    {num}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {/* Grid */}
        <Grid container spacing={3} columns={60}>
          {loading
            ? Array.from({ length: 10 }).map((_, i) => (
                <Grid size={{ xs: 30, sm: 20, md: 15, lg: 12 }} key={i}>
                  <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 4 }} />
                </Grid>
              ))
            : paginatedCategories.map((cat, idx) => (
                <Grid size={{ xs: 30, sm: 20, md: 15, lg: 12 }} key={cat.id}>
                  {/* lg: 12 in 60-column grid = 5 items/row (60/12=5) */}
                  <Paper
                    component={Link}
                    to={`/products?main_category_id=${cat.id}`}
                    elevation={0}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      p: 2,
                      height: '100%',
                      borderRadius: 4,
                      textDecoration: 'none',
                      bgcolor: 'background.paper',
                      border: `1px solid ${theme.palette.divider}`,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      position: 'relative',
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: theme.shadows[4],
                        borderColor: 'primary.main',
                        '& .cat-icon': {
                          transform: 'scale(1.1) rotate(3deg)',
                          bgcolor: 'primary.main',
                          color: 'white',
                        },
                      },
                    }}
                  >
                    {/* Badge for Product Count */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        bgcolor: 'primary.main',
                        color: 'white',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 20,
                        zIndex: 2,
                      }}
                    >
                      {cat.productCount}
                    </Box>

                    {/* Image / Icon Container */}
                    <Box
                      className="cat-icon"
                      sx={{
                        width: 230,
                        height: 230,
                        mb: 2,
                        mt: 2,
                        borderRadius: '50%',
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {cat.image ? (
                        <Box
                          component="img"
                          src={cat.image}
                          alt={cat.name}
                          sx={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '50%',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        <FilterListIcon fontSize="large" />
                      )}
                    </Box>

                    {/* Name */}
                    <Typography
                      variant="h6"
                      align="center"
                      fontWeight={700}
                      color="text.primary"
                      sx={{ mb: 0.5, px: 1, width: '100%' }}
                      noWrap
                    >
                      {cat.name}
                    </Typography>

                    {/* Sub-text (Optional description or "View Products") */}
                    <Typography variant="caption" color="text.secondary" align="center">
                      {t('تصفح المنتجات')}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
        </Grid>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              color="primary"
              size="large"
              showFirstButton
              showLastButton
              sx={{
                '& .MuiPaginationItem-root': {
                  borderRadius: 2,
                  fontWeight: 600,
                },
              }}
            />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 4 }}>
            {error}
          </Alert>
        )}
      </Container>
    </Box>
  );
};

export default Categories;
