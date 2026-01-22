import { useState, useEffect, useCallback, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Typography,
  Stack,
  Chip,
  Grid,
  Button,
  Tooltip,
  useTheme,
  keyframes,
  alpha,
  Fade,
  Grow,
  IconButton,
  Avatar,
} from '@mui/material';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';

import productsAPI from '../../api/main-store/products';
import storeTypesAPI from '../../api/main-store/storeTypes';
import brandsAPI from '../../api/main-store/brands';
import { ProductContext } from '../../context/EcommerceContext';
import { CustomizerContext } from '../../context/CustomizerContext';
import { getApiBaseUrl } from '../../utils/apiConfig';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const API_BASE_URL = getApiBaseUrl();
import ProductCard from '../../components/shop/ProductCard';
import StorefrontIcon from '@mui/icons-material/Storefront';

// Slider Images
import slider1 from '../../assets/images/slider/01.jpg';
import slider2 from '../../assets/images/slider/02.jpg';
import slider3 from '../../assets/images/slider/03.jpg';
import slider4 from '../../assets/images/slider/04.jpg';

// Premium Animations
const fadeIn = keyframes`from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); }`;
const float = keyframes`0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); }`;

const getHeroSlides = (t) => [
  {
    id: 1,
    title: t('أحدث أجهزة الفيب'),
    subtitle: t('اكتشف مجموعتنا الحصرية من أرقى الموديلات العالمية التي تناسب جميع الأذواق'),
    image: slider1,
    badge: t('وصل حديثاً'),
    buttonText: t('تسوق الأجهزة'),
    link: '/products',
  },
  {
    id: 2,
    title: t('نكهات مميزة'),
    subtitle: t('تشكيلة فاخرة من النكهات الأصلية لتجربة استثنائية ترضي حواسك'),
    image: slider2,
    badge: t('الأكثر طلباً'),
    buttonText: t('اكتشف النكهات'),
    link: '/products',
  },
  {
    id: 3,
    title: t('إكسسوارات احترافية'),
    subtitle: t('كل ما تحتاجه للحفاظ على أداء جهازك بأعلى كفاءة وجودة'),
    image: slider4,
    badge: t('جودة عالية'),
    buttonText: t('تصفح الإكسسوارات'),
    link: '/products',
  },
  {
    id: 4,
    title: t('عروض حصرية'),
    subtitle: t('خصومات هائلة على الباقات والمنتجات المختارة لفترة محدودة'),
    image: slider3,
    badge: t('خصم خاص'),
    buttonText: t('تصفح العروض'),
    link: '/products',
  },
];

// Helper component to strip props that cause warnings in React Slick
// eslint-disable-next-line react/prop-types
const CustomSliderArrow = ({ onClick, direction }) => {
  const theme = useTheme();
  const isNext = direction === 'next';

  return (
    <IconButton
      onClick={onClick}
      sx={{
        position: 'absolute',
        [isNext ? 'right' : 'left']: -60,
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 10,
        width: 50,
        height: 50,
        bgcolor: theme.palette.mode === 'light' ? '#000' : '#fff', // High contrast solid background
        color: theme.palette.mode === 'light' ? '#fff' : '#000',
        boxShadow: theme.shadows[8],
        border: `4px solid ${theme.palette.background.paper}`, // Nice border to separate from background
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        display: { xs: 'none', md: 'flex' },
        '&:hover': {
          bgcolor: theme.palette.primary.main,
          color: '#fff',
          transform: 'translateY(-50%) scale(1.15)',
          boxShadow: theme.shadows[12],
          borderColor: theme.palette.primary.main,
        },
      }}
    >
      {isNext ? (
        <ArrowBackIcon sx={{ fontSize: '2rem' }} />
      ) : (
        <ArrowForwardIcon sx={{ fontSize: '2rem' }} />
      )}
    </IconButton>
  );
};

/**
 * ShopHome
 * واجهة المتجر الرئيسية بتصميم "World Class"
 */

const ShopHome = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { addToCart, toggleWishlist, wishList } = useContext(ProductContext);
  const { isLanguage } = useContext(CustomizerContext);
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [editorPicks, setEditorPicks] = useState([]);
  const [brands, setBrands] = useState([]);

  // Helper to get localized string from store type object (flat structure) or product object (nested)
  const getLoc = (obj, field = 'name') => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;

    // Handle StoreType flat structure (name, name_en)
    if (obj.name_en !== undefined) {
      if (isLanguage === 'en') return obj[`${field}_en`] || obj[field] || '';
      return obj[field] || obj[`${field}_en`] || '';
    }

    // Handle Product nested structure (name: {ar: ..., en: ...})
    const val = obj[field] || obj;
    if (typeof val === 'string') return val;
    return val[isLanguage] || val.ar || val.en || '';
  };
  const calculatePrice = (product) => {
    const basePrice = parseFloat(product.store_cost_price || product.price) || 0;
    const comparePriceRaw = parseFloat(product.compare_price) || 0;

    // 1. Check for Active Special Offer
    // 1. Check for Active Special Offer
    let activeOffer = null;

    if (product.special_offers && Array.isArray(product.special_offers)) {
      const now = new Date();
      activeOffer = product.special_offers.find((offer) => {
        // special_offers_stop: true means the offer is STOPPED (inactive)
        if (offer.special_offers_stop) return false;

        if (offer.special_offers_startdate) {
          const start = new Date(offer.special_offers_startdate);
          start.setHours(0, 0, 0, 0);
          if (now < start) return false;
        }

        if (offer.special_offers_enddate) {
          const end = new Date(offer.special_offers_enddate);
          end.setHours(23, 59, 59, 999);
          if (now > end) return false;
        }

        return true;
      });
    }

    // Check for Active Bundle Offer if no Special Offer
    if (!activeOffer && product.bundle_offers && Array.isArray(product.bundle_offers)) {
      activeOffer = product.bundle_offers.find((offer) => offer.bundle_offers_active);
    }

    // 2. Determine Discount Source
    let productDiscount = 0;
    let discountType = 'percentage';

    if (activeOffer) {
      // Check if it's a special offer or bundle offer by existence of keys
      if (activeOffer.special_offers_price !== undefined) {
        productDiscount = parseFloat(activeOffer.special_offers_price) || 0;
        discountType = activeOffer.special_offers_type || 'percentage';
      } else {
        productDiscount = parseFloat(activeOffer.bundle_offers_price) || 0;
        discountType = activeOffer.bundle_offers_type || 'percentage';
      }
    } else {
      productDiscount = parseFloat(product.discount) || 0;
      discountType = product.discount_type || 'percentage';
    }

    let finalPrice = basePrice;
    let oldPrice = basePrice;
    let discount = 0;

    if (productDiscount > 0) {
      oldPrice = basePrice;
      if (discountType === 'percentage') {
        finalPrice = basePrice - basePrice * (productDiscount / 100);
        discount = Math.round(productDiscount);
      } else {
        finalPrice = basePrice - productDiscount;
        discount = Math.round((productDiscount / basePrice) * 100);
      }
    } else if (comparePriceRaw > basePrice) {
      oldPrice = comparePriceRaw;
      finalPrice = basePrice;
      discount = Math.round(((oldPrice - finalPrice) / oldPrice) * 100);
    }

    return {
      finalPrice: Math.max(0, finalPrice),
      oldPrice,
      discount,
      discountType,
      productDiscount,
    };
  };

  const [heroSlides, setHeroSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const fetchFeaturedData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch Store Types instead of Categories
      const storeTypesResponse = await storeTypesAPI.getAll();
      let storeTypesList = [];
      if (storeTypesResponse?.data) {
        storeTypesList = storeTypesResponse.data;
      } else if (Array.isArray(storeTypesResponse)) {
        storeTypesList = storeTypesResponse;
      }

      // Transform for display
      const transformedStoreTypes = storeTypesList.slice(0, 6).map((st) => ({
        id: st.id,
        name: getLoc(st, 'name'),
        slug: st.code || '',
        image: st.image || '',
        products_count: 0,
        departments_count: 0,
        original_id: st.id, // Keep ID reference
      }));

      setCategories(transformedStoreTypes);

      // Fetch real counts in parallel
      const enrichedStoreTypes = await Promise.all(
        transformedStoreTypes.map(async (st) => {
          let productsCount = 0;
          let departmentsCount = 0;

          try {
            // Fetch Departments (Categories) for this Store Type
            const baseUrl = API_BASE_URL.replace(/\/+$/, '');
            const catRes = await fetch(`${baseUrl}/v1/shop/categories?store_type_id=${st.id}`, {
              headers: { Accept: 'application/json' },
            });

            if (catRes.ok) {
              const catData = await catRes.json();
              const types = catData.data || catData || [];
              departmentsCount = types.length;

              // Sum up active products from all categories
              productsCount = types.reduce((sum, cat) => {
                const count =
                  cat.active_products_count ||
                  cat.activeProductsCount ||
                  cat.products_count ||
                  cat.productsCount ||
                  cat.product_count ||
                  0;
                return sum + parseInt(count);
              }, 0);
            }
          } catch (e) {
            console.error(`Failed to fetch counts for store type ${st.id}`, e);
          }

          return {
            ...st,
            products_count: productsCount,
            departments_count: departmentsCount,
          };
        }),
      );

      setCategories(enrichedStoreTypes);

      try {
        const featuredProductsResponse = await productsAPI.getAll({ featured: true, limit: 8 });
        if (featuredProductsResponse?.data) {
          setEditorPicks(featuredProductsResponse.data);
        }
      } catch (e) {
        console.error(e);
      }

      try {
        const brandsResponse = await brandsAPI.getAll({ limit: 15 });
        if (brandsResponse) {
          setBrands(brandsResponse);
        }
      } catch (e) {
        console.error(e);
      }

      setHeroSlides(getHeroSlides(t));
    } catch (err) {
      setError(err.message || t('حدث خطأ في تحميل البيانات'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeaturedData();
  }, [fetchFeaturedData]);

  // Auto-slide hero
  useEffect(() => {
    if (heroSlides.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000); // 6 seconds for better reading
    return () => clearInterval(interval);
  }, [heroSlides.length]);

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', pb: 10 }}>
      {/* 1. Immersive Hero Section */}
      <Box sx={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
        {heroSlides.map((slide, index) => (
          <Box
            key={slide.id}
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: currentSlide === index ? 1 : 0,
              visibility: currentSlide === index ? 'visible' : 'hidden',
              transition: 'opacity 1.5s ease-in-out, visibility 1.5s',
            }}
          >
            {/* Background Image with Zoom Effect */}
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${slide.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                transform: currentSlide === index ? 'scale(1)' : 'scale(1.1)',
                transition: 'transform 8s ease', // Slow zoom
              }}
            />
            {/* Gradient Overlay */}
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 100%)',
              }}
            />

            {/* Content */}
            <Container
              maxWidth="xl"
              sx={{
                height: '100%',
                position: 'relative',
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Stack spacing={3} sx={{ maxWidth: 800, color: '#fff', pt: 10 }}>
                <Fade
                  in={currentSlide === index}
                  timeout={1000}
                  style={{ transitionDelay: '300ms' }}
                >
                  <Box>
                    <Chip
                      label={slide.badge}
                      sx={{
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: 2,
                        borderRadius: 0,
                        px: 2,
                      }}
                    />
                  </Box>
                </Fade>

                <Grow
                  in={currentSlide === index}
                  timeout={1200}
                  style={{ transitionDelay: '500ms' }}
                >
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '3rem', md: '5.5rem' },
                      fontWeight: 900,
                      lineHeight: 1.1,
                      textShadow: '0 10px 30px rgba(0,0,0,0.3)',
                    }}
                  >
                    {slide.title}
                  </Typography>
                </Grow>

                <Fade
                  in={currentSlide === index}
                  timeout={1400}
                  style={{ transitionDelay: '700ms' }}
                >
                  <Typography
                    variant="h5"
                    sx={{
                      fontSize: { xs: '1.1rem', md: '1.5rem' },
                      fontWeight: 300,
                      opacity: 0.9,
                      maxWidth: 600,
                      lineHeight: 1.6,
                    }}
                  >
                    {slide.subtitle}
                  </Typography>
                </Fade>

                <Fade
                  in={currentSlide === index}
                  timeout={1600}
                  style={{ transitionDelay: '900ms' }}
                >
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate(slide.link)}
                    sx={{
                      width: 'fit-content',
                      px: 5,
                      py: 2,
                      borderRadius: 0,
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      bgcolor: 'background.paper',
                      color: 'text.primary',
                      '&:hover': {
                        bgcolor: alpha(theme.palette.background.paper, 0.9),
                        transform: 'translateY(-2px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                    endIcon={<ArrowForwardIcon />}
                  >
                    {slide.buttonText}
                  </Button>
                </Fade>
              </Stack>
            </Container>
          </Box>
        ))}

        {/* Custom Dots */}
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            position: 'absolute',
            bottom: 50,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
          }}
        >
          {heroSlides.map((_, idx) => (
            <Box
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              sx={{
                width: currentSlide === idx ? 40 : 12,
                height: 4,
                bgcolor: '#fff',
                opacity: currentSlide === idx ? 1 : 0.5,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
              }}
            />
          ))}
        </Stack>
      </Box>

      {/* 2. Features Section - Glass Strip */}
      <Container maxWidth="xl" sx={{ mt: -8, position: 'relative', zIndex: 5, mb: 10 }}>
        <Box
          sx={{
            bgcolor: alpha(theme.palette.background.paper, 0.8),
            backdropFilter: 'blur(20px)',
            boxShadow: theme.shadows[10],
            borderRadius: 4,
            p: 5,
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
        >
          <Grid container spacing={4} justifyContent="center" alignItems="center">
            {[
              {
                icon: <LocalShippingOutlinedIcon sx={{ fontSize: 40 }} />,
                title: t('شحن سريع ومجاني'),
                desc: t('للطلبات التي تزيد عن 500 ريال'),
              },
              {
                icon: <VerifiedUserOutlinedIcon sx={{ fontSize: 40 }} />,
                title: t('دفع آمن 100%'),
                desc: t('حماية كاملة لبياناتك الشخصية'),
              },
              {
                icon: <SupportAgentOutlinedIcon sx={{ fontSize: 40 }} />,
                title: t('دعم فني 24/7'),
                desc: t('فريقنا جاهز لخدمتك في أي وقت'),
              },
            ].map((feature, i) => (
              <Grid key={i} size={{ xs: 12, md: 4 }}>
                <Stack direction="row" spacing={3} alignItems="center">
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Box>
                    <Typography variant="h6" fontWeight={800}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feature.desc}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      <Container maxWidth="xl">
        {/* 3. Categories - Masonry Style */}
        <Box sx={{ mb: 12 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="end" sx={{ mb: 5 }}>
            <Box>
              <Typography variant="overline" color="primary" letterSpacing={2} fontWeight={700}>
                {t('أنواع المتاجر')}
              </Typography>
              <Typography variant="h2" fontWeight={800} sx={{ mt: 1 }}>
                {t('تسوق حسب نوع المتجر')}
              </Typography>
            </Box>
            <Button
              endIcon={<ArrowForwardIcon />}
              color="inherit"
              onClick={() => navigate('/categories')}
            >
              {t('عرض الكل')}
            </Button>
          </Stack>

          <Grid container spacing={3}>
            {categories.map((cat, idx) => (
              <Grid key={cat.id} size={{ xs: 6, md: 4 }}>
                <Box
                  onClick={() => navigate(`/categories?store_type_id=${cat.id}`)}
                  sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    borderRadius: 4,
                    bgcolor: theme.palette.background.paper,
                    border: '1px solid',
                    borderColor: 'divider',
                    p: 4,
                    height: 220,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow:
                      theme.palette.mode === 'dark'
                        ? '0 4px 20px rgba(0,0,0,0.2)'
                        : '0 4px 20px rgba(0,0,0,0.05)',
                    group: 'true', // Marker for hover
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      borderColor: 'primary.main',
                      boxShadow:
                        theme.palette.mode === 'dark'
                          ? '0 10px 40px rgba(0,0,0,0.4)'
                          : '0 10px 40px rgba(0,0,0,0.1)',
                      '& .icon-box': {
                        bgcolor: 'primary.main',
                        color: 'white',
                        transform: 'scale(1.1) rotate(5deg)',
                      },
                    },
                  }}
                >
                  {/* Decorative Background Circle */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -50,
                      right: -50,
                      width: 150,
                      height: 150,
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.primary.main, 0.05),
                      transition: '0.5s',
                    }}
                  />

                  <Box
                    className="icon-box"
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: 3,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    <StorefrontIcon fontSize="large" />
                  </Box>

                  <Typography variant="h5" fontWeight={800} gutterBottom>
                    {cat.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.8 }}>
                    {cat.departments_count} {t('قسم')} • {cat.products_count} {t('منتج')}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* 4. Editor's Picks - Carousel/Grid */}
        <Box sx={{ mb: 15 }}>
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="overline" color="primary" letterSpacing={3} fontWeight={700}>
              {t('مختاراتنا لك')}
            </Typography>
            <Typography variant="h2" fontWeight={800} sx={{ mt: 1 }}>
              {t('منتجات مميزة')}
            </Typography>
          </Box>

          <Grid container spacing={4} columns={60}>
            {editorPicks.map((product) => (
              <Grid size={{ xs: 60, sm: 30, md: 20, lg: 12 }} key={product.id}>
                <ProductCard product={product} />
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: 'center', mt: 6 }}>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/products')}
              sx={{ borderRadius: 999, px: 6, border: '2px solid', fontWeight: 700 }}
            >
              {t('عرض كل المنتجات')}
            </Button>
          </Box>
        </Box>

        {/* 5. Brands Slider Section */}
        {brands.length > 0 && (
          <Box sx={{ mb: 15 }}>
            <Box sx={{ textAlign: 'center', mb: 8 }}>
              <Typography variant="overline" color="primary" letterSpacing={3} fontWeight={700}>
                {t('شركاؤنا')}
              </Typography>
              <Typography variant="h2" fontWeight={800} sx={{ mt: 1 }}>
                {t('أفضل العلامات التجارية')}
              </Typography>
            </Box>

            <Box sx={{ px: { xs: 2, md: 8 }, mt: 4 }}>
              <Slider
                dots={false}
                infinite={true}
                speed={500}
                slidesToShow={6}
                slidesToScroll={2}
                autoplay={true}
                autoplaySpeed={3000}
                responsive={[
                  {
                    breakpoint: 1024,
                    settings: { slidesToShow: 4 },
                  },
                  {
                    breakpoint: 768,
                    settings: { slidesToShow: 3 },
                  },
                  {
                    breakpoint: 480,
                    settings: { slidesToShow: 2 },
                  },
                ]}
                nextArrow={<CustomSliderArrow direction="next" />}
                prevArrow={<CustomSliderArrow direction="prev" />}
              >
                {brands.map((brand) => (
                  <Box key={brand.id} sx={{ px: 2, pb: 4 }}>
                    <Tooltip
                      title={getLoc(brand, 'name')}
                      placement="top"
                      arrow
                      componentsProps={{
                        tooltip: {
                          sx: {
                            bgcolor: 'primary.main',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                          },
                        },
                        arrow: {
                          sx: {
                            color: 'primary.main',
                          },
                        },
                      }}
                    >
                      <Box
                        onClick={() => {
                          if (brand?.id) {
                            navigate(`/products?brand_id=${brand.id}`);
                          }
                        }}
                        sx={{
                          p: 4,
                          borderRadius: 4,
                          bgcolor: 'background.paper',
                          border: '1px solid',
                          borderColor: 'divider',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          height: 180,
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            boxShadow: theme.shadows[6],
                            borderColor: 'primary.main',
                          },
                        }}
                      >
                        <Box
                          component="img"
                          src={brand.logo || brand.image || '/images/placeholder.png'}
                          alt={getLoc(brand, 'name')}
                          sx={{
                            width: '100%',
                            height: 110,
                            objectFit: 'contain',
                            mb: 2,
                            filter: 'grayscale(100%)',
                            opacity: 0.7,
                            transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                            '.slick-slider:hover &': { filter: 'grayscale(0%)', opacity: 1 },
                            '&:hover': {
                              filter: 'none !important',
                              opacity: 1,
                              transform: 'scale(1.2)',
                            },
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                        <Typography
                          variant="subtitle2"
                          fontWeight={700}
                          sx={{ display: 'none' }} // Hidden if image loads
                        >
                          {getLoc(brand, 'name')}
                        </Typography>
                        {!brand.logo && !brand.image && (
                          <Typography variant="h6" fontWeight={700} color="text.secondary">
                            {getLoc(brand, 'name')}
                          </Typography>
                        )}
                      </Box>
                    </Tooltip>
                  </Box>
                ))}
              </Slider>
            </Box>
          </Box>
        )}

        {/* 6. Testimonials Section */}
        <Box sx={{ mb: 15 }}>
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="overline" color="primary" letterSpacing={3} fontWeight={700}>
              {t('ماذا يقول العملاء عنا')}
            </Typography>
            <Typography variant="h2" fontWeight={800} sx={{ mt: 1 }}>
              {t('تجارب حقيقية')}
            </Typography>
          </Box>

          <Box sx={{ px: { xs: 2, md: 8 } }}>
            <Slider
              dots={true}
              infinite={true}
              speed={800}
              slidesToShow={3}
              slidesToScroll={1}
              autoplay={true}
              autoplaySpeed={5000}
              responsive={[
                {
                  breakpoint: 1024,
                  settings: { slidesToShow: 2 },
                },
                {
                  breakpoint: 600,
                  settings: { slidesToShow: 1 },
                },
              ]}
              nextArrow={<CustomSliderArrow direction="next" />}
              prevArrow={<CustomSliderArrow direction="prev" />}
            >
              {[
                {
                  name: t('أحمد محمد'),
                  role: t('عميل مميز'),
                  text: t(
                    'تجربة تسوق رائعة جداً، المنتجات وصلت في وقت قياسي والتغليف كان ممتازاً. بالتأكيد سأقوم بالشراء مرة أخرى.',
                  ),
                  avatar: '',
                },
                {
                  name: t('سارة علي'),
                  role: t('مصممة جرافيك'),
                  text: t(
                    'الدعم الفني متجاوب جداً وساعدوني في اختيار المنتج المناسب لاحتياجاتي. الجودة تفوق التوقعات.',
                  ),
                  avatar: '',
                },
                {
                  name: t('خالد عبدالله'),
                  role: t('رائد أعمال'),
                  text: t(
                    'منصة احترافية بكل المقاييس. سهولة في التصفح والدفع، والمنتجات أصلية وبأسعار منافسة.',
                  ),
                  avatar: '',
                },
                {
                  name: t('مها حسن'),
                  role: t('مدونة'),
                  text: t(
                    'أحببت التنوع الكبير في المنتجات. كل ما أحتاجه أجده هنا بجودة عالية. شكراً لكم على هذه الخدمة المميزة.',
                  ),
                  avatar: '',
                },
              ].map((testimonial, i) => (
                <Box key={i} sx={{ px: 2, pb: 4, pt: 2 }}>
                  <Box
                    sx={{
                      p: 4,
                      borderRadius: 4,
                      bgcolor: 'background.paper',
                      boxShadow: theme.shadows[4],
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      position: 'relative',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-10px)',
                        boxShadow: theme.shadows[10],
                        '& .quote-icon': {
                          transform: 'scale(1.2) rotate(10deg)',
                          color: 'primary.main',
                        },
                      },
                    }}
                  >
                    <FormatQuoteIcon
                      className="quote-icon"
                      sx={{
                        fontSize: 60,
                        position: 'absolute',
                        top: 20,
                        right: 20,
                        color: alpha(theme.palette.text.secondary, 0.1),
                        transition: '0.3s',
                      }}
                    />
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      sx={{
                        mb: 3,
                        lineHeight: 1.8,
                        position: 'relative',
                        zIndex: 1,
                        height: 80,
                        overflow: 'hidden',
                      }}
                    >
                      "{testimonial.text}"
                    </Typography>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar
                        sx={{
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          color: 'primary.main',
                          fontWeight: 700,
                        }}
                      >
                        {testimonial.name[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" fontWeight={700}>
                          {testimonial.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {testimonial.role}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                </Box>
              ))}
            </Slider>
          </Box>
        </Box>

        {/* 6. Newsletter Section - Clean Box */}
        <Box
          sx={{
            bgcolor: 'primary.main',
            borderRadius: 6,
            p: { xs: 4, md: 8 },
            color: '#fff',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
            mb: 5,
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 600, mx: 'auto' }}>
            <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>
              {t('انضم لعائلتنا')}
            </Typography>
            <Typography sx={{ mb: 4, opacity: 0.9 }}>
              {t(
                'كن أول من يعلم عن العروض الحصرية والمنتجات الجديدة. اشترك الآن واحصل على خصم 10% على طلبك الأول.',
              )}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              sx={{ maxWidth: 400, mx: 'auto' }}
            >
              <Box
                component="input"
                placeholder={t('البريد الإلكتروني')}
                sx={{
                  flex: 1,
                  px: 3,
                  py: 1.5,
                  borderRadius: 999,
                  outline: 'none',
                  fontSize: '1rem',
                  bgcolor: 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  '&::placeholder': { color: 'rgba(255,255,255,0.6)' },
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              />
              <Button
                variant="contained"
                sx={{
                  bgcolor: '#fff',
                  color: 'primary.main',
                  fontWeight: 700,
                  borderRadius: 999,
                  px: 4,
                  '&:hover': { bgcolor: '#f5f5f5' },
                }}
              >
                {t('اشتراك')}
              </Button>
            </Stack>
          </Box>

          {/* Decoration Circles */}
          <Box
            sx={{
              position: 'absolute',
              top: -100,
              left: -100,
              width: 300,
              height: 300,
              borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,0.1)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,0.1)',
            }}
          />
        </Box>
      </Container>
    </Box>
  );
};

export default ShopHome;
