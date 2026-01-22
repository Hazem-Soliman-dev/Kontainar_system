import { useMemo, useState, useEffect, useCallback, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Stack,
  Grid,
  TextField,
  InputAdornment,
  ToggleButtonGroup,
  ToggleButton,
  Slider,
  Divider,
  CircularProgress,
  useTheme,
  alpha,
  Drawer,
  Button,
  Select,
  MenuItem,
  Paper,
  Collapse,
  Pagination,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import GridViewIcon from '@mui/icons-material/GridView';
import ViewListIcon from '@mui/icons-material/ViewList';
import FilterListIcon from '@mui/icons-material/FilterList';
import TuneIcon from '@mui/icons-material/Tune';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

import productsAPI from '../../api/main-store/products';
import departmentsAPI from '../../api/system/departments';
import brandsAPI from '../../api/main-store/brands'; // Import Brands API
import ProductCard from '../../components/shop/ProductCard';
import { ProductContext } from '../../context/EcommerceContext';
import { CustomizerContext } from '../../context/CustomizerContext';

// Extracted Filter Component to prevent re-renders and focus loss
const FiltersContent = ({
  localSearch,
  setLocalSearch,
  handleApplyFilters,
  expandedSections,
  toggleSection,
  localCategory,
  setLocalCategory,
  allMainCategories,
  localBrand,
  setLocalBrand,
  allBrands,
  localPriceRange,
  setLocalPriceRange,
  maxPrice,
  theme,
  getLoc,
}) => {
  const { t } = useTranslation();
  return (
    <Box sx={{ p: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1} mb={3}>
        <TuneIcon color="primary" />
        <Typography variant="h6" fontWeight={800}>
          {t('تصفية النتائج')}
        </Typography>
      </Stack>

      {/* Search */}
      <Box mb={4}>
        <TextField
          fullWidth
          placeholder={t('بحث...')}
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleApplyFilters()}
          sx={{
            mb: 1,
            '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'background.paper' },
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

      {/* Categories */}
      <Box mb={4}>
        <Stack
          direction="row"
          justifyContent="space-between"
          sx={{ cursor: 'pointer', mb: 2 }}
          onClick={() => toggleSection('category')}
        >
          <Typography fontWeight={700}>{t('الفئات')}</Typography>
          {expandedSections.category ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </Stack>
        <Collapse in={expandedSections.category}>
          <Stack spacing={1}>
            <Typography
              variant="body2"
              sx={{
                cursor: 'pointer',
                p: 1,
                borderRadius: 2,
                bgcolor: !localCategory ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                color: !localCategory ? 'primary.main' : 'text.primary',
                fontWeight: !localCategory ? 700 : 400,
              }}
              onClick={() => setLocalCategory('')}
            >
              {t('الكل')}
            </Typography>
            {allMainCategories.map((cat) => (
              <Typography
                key={cat.id}
                variant="body2"
                sx={{
                  cursor: 'pointer',
                  p: 1,
                  borderRadius: 2,
                  bgcolor:
                    localCategory == cat.id
                      ? alpha(theme.palette.primary.main, 0.1)
                      : 'transparent',
                  color: localCategory == cat.id ? 'primary.main' : 'text.primary',
                  fontWeight: localCategory == cat.id ? 700 : 400,
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.05) },
                }}
                onClick={() => setLocalCategory(cat.id)}
              >
                {getLoc(cat.name)}
              </Typography>
            ))}
          </Stack>
        </Collapse>
      </Box>

      <Divider sx={{ my: 3 }} />

      {/* Brands */}
      <Box mb={4}>
        <Stack
          direction="row"
          justifyContent="space-between"
          sx={{ cursor: 'pointer', mb: 2 }}
          onClick={() => toggleSection('brand')}
        >
          <Typography fontWeight={700}>{t('العلامات التجارية')}</Typography>
          {expandedSections.brand ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </Stack>
        <Collapse in={expandedSections.brand}>
          <Stack spacing={1}>
            <Typography
              variant="body2"
              sx={{
                cursor: 'pointer',
                p: 1,
                borderRadius: 2,
                bgcolor: !localBrand ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                color: !localBrand ? 'primary.main' : 'text.primary',
                fontWeight: !localBrand ? 700 : 400,
              }}
              onClick={() => setLocalBrand('')}
            >
              {t('الكل')}
            </Typography>
            {allBrands.map((brand) => (
              <Typography
                key={brand.id}
                variant="body2"
                sx={{
                  cursor: 'pointer',
                  p: 1,
                  borderRadius: 2,
                  bgcolor:
                    localBrand == brand.id ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                  color: localBrand == brand.id ? 'primary.main' : 'text.primary',
                  fontWeight: localBrand == brand.id ? 700 : 400,
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.05) },
                }}
                onClick={() => setLocalBrand(brand.id)}
              >
                {getLoc(brand.name)}
              </Typography>
            ))}
          </Stack>
        </Collapse>
      </Box>

      <Divider sx={{ my: 3 }} />

      {/* Price Range */}
      <Box mb={4}>
        <Stack
          direction="row"
          justifyContent="space-between"
          sx={{ cursor: 'pointer', mb: 2 }}
          onClick={() => toggleSection('price')}
        >
          <Typography fontWeight={700}>{t('السعر')}</Typography>
          {expandedSections.price ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </Stack>
        <Collapse in={expandedSections.price}>
          <Box px={1}>
            <Stack direction="row" spacing={2} mb={2}>
              <TextField
                label={t('من')}
                size="small"
                type="number"
                value={localPriceRange[0]}
                onChange={(e) => setLocalPriceRange([Number(e.target.value), localPriceRange[1]])}
              />
              <TextField
                label={t('إلى')}
                size="small"
                type="number"
                value={localPriceRange[1]}
                onChange={(e) => setLocalPriceRange([localPriceRange[0], Number(e.target.value)])}
              />
            </Stack>
            <Slider
              value={localPriceRange}
              onChange={(_, v) => setLocalPriceRange(v)}
              valueLabelDisplay="auto"
              min={0}
              max={maxPrice}
            />
          </Box>
        </Collapse>
      </Box>

      {/* Apply Button */}
      <Button
        variant="contained"
        fullWidth
        size="large"
        onClick={handleApplyFilters}
        sx={{ borderRadius: 3, fontWeight: 700 }}
      >
        {t('عرض النتائج')}
      </Button>
    </Box>
  );
};

/**
 * Products Page
 * صفحة المنتجات بتصميم بريميوم فلاتر في قائمة جانبية (Drawer)
 */

const ShopProducts = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();
  const { addToCart, toggleWishlist, wishList } = useContext(ProductContext);
  const { isLanguage } = useContext(CustomizerContext);
  const [searchParams, setSearchParams] = useSearchParams();

  // Helper to get localized string
  const getLoc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[isLanguage] || obj.ar || obj.en || '';
  };

  // Helper to calculate price and discount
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

  // Data State

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Categories & Brands State
  const [allMainCategories, setAllMainCategories] = useState([]);
  const [allBrands, setAllBrands] = useState([]);

  // Filters State
  const search = searchParams.get('search') || '';
  const selectedMainCategory = searchParams.get('main_category_id') || '';
  const selectedSubCategory = searchParams.get('sub_category_id') || '';
  const selectedBrand = searchParams.get('brand_id') || '';

  // Local Filter State (for manual application)
  const [localSearch, setLocalSearch] = useState(search);
  const [localCategory, setLocalCategory] = useState(selectedMainCategory);
  const [localBrand, setLocalBrand] = useState(selectedBrand);
  // Ensure localPriceRange is initialized from params or default immediately
  const [localPriceRange, setLocalPriceRange] = useState([
    searchParams.get('min_price') ? Number(searchParams.get('min_price')) : 0,
    searchParams.get('max_price') ? Number(searchParams.get('max_price')) : 10000,
  ]);

  // Sync local state when URL params change (e.g. navigation from Home)
  useEffect(() => {
    setLocalSearch(searchParams.get('search') || '');
    setLocalCategory(searchParams.get('main_category_id') || '');
    setLocalBrand(searchParams.get('brand_id') || '');
    // Sync price only if params exist to avoid resetting to default if user is actively changing
    const minP = searchParams.get('min_price');
    const maxP = searchParams.get('max_price');
    if (minP !== null && maxP !== null) {
      setLocalPriceRange([Number(minP), Number(maxP)]);
    }
  }, [searchParams]);

  // Apply Filters Function
  const handleApplyFilters = () => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);

      if (localSearch) newParams.set('search', localSearch);
      else newParams.delete('search');

      if (localCategory) newParams.set('main_category_id', localCategory);
      else newParams.delete('main_category_id');

      if (localBrand) newParams.set('brand_id', localBrand);
      else newParams.delete('brand_id');

      newParams.set('min_price', localPriceRange[0]);
      newParams.set('max_price', localPriceRange[1]);

      // Reset page on filter change
      newParams.set('page', '1');
      return newParams;
    });
    setFiltersOpen(false); // Close drawer on mobile
  };

  // Helper to update URL params
  const updateFilter = (key, value) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      if (value) {
        newParams.set(key, value);
      } else {
        newParams.delete(key);
      }
      return newParams;
    });
  };
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [maxPrice, setMaxPrice] = useState(10000); // Dynamic max price from products

  // Persist Sort Preference
  const [sortBy, setSortBy] = useState(() => {
    return localStorage.getItem('productSortBy') || 'created_at-desc';
  });

  useEffect(() => {
    if (sortBy) {
      localStorage.setItem('productSortBy', sortBy);
    }
  }, [sortBy]);

  const [viewMode, setViewMode] = useState('grid');

  // Pagination State
  // Pagination State
  const pageParam = searchParams.get('page');
  const [page, setPage] = useState(pageParam ? parseInt(pageParam) : 1);

  // Sync page state with URL params
  useEffect(() => {
    const p = searchParams.get('page');
    setPage(p ? parseInt(p) : 1);
  }, [searchParams]);

  // Load productsPerPage from localStorage or URL or default 20
  const limitParam = searchParams.get('limit');
  const savedLimit = localStorage.getItem('productsPerPage');
  const initialLimit = limitParam ? parseInt(limitParam) : savedLimit ? parseInt(savedLimit) : 20;

  const [productsPerPage, setProductsPerPage] = useState(initialLimit);
  const [totalProducts, setTotalProducts] = useState(0);

  // Progressive Loading State
  const [displayedProducts, setDisplayedProducts] = useState([]);
  const [internalLoading, setInternalLoading] = useState(false);
  const loadedCount = displayedProducts.length;
  const BATCH_SIZE = 20;

  // Persist limit to localStorage
  useEffect(() => {
    localStorage.setItem('productsPerPage', productsPerPage);
  }, [productsPerPage]);

  // Filter Drawer State (Universal)
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Expanded sections in sidebar
  const [expandedSections, setExpandedSections] = useState({
    category: false,
    brand: false,
    price: true,
    sort: true,
  });

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Fetch Categories Independent of Filters
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await departmentsAPI.getMain();
        if (response && response.data) {
          setAllMainCategories(response.data);
        } else if (Array.isArray(response)) {
          setAllMainCategories(response);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };

    const fetchBrands = async () => {
      try {
        const response = await brandsAPI.getAll();
        if (response && response.data) {
          setAllBrands(response.data);
        } else if (Array.isArray(response)) {
          setAllBrands(response);
        }
      } catch (err) {
        console.error('Error fetching brands:', err);
      }
    };

    fetchCategories();
    fetchBrands();
  }, []);

  // Fetch Products - Refactored for Progressive Loading
  const fetchProducts = useCallback(
    async (isScroll = false) => {
      try {
        if (!isScroll) {
          setLoading(true);
          setDisplayedProducts([]);
        } else {
          setInternalLoading(true);
        }

        setError(null);

        // Determine how many items we have currently loaded for this "Page"
        // If reset (isScroll=false), we start at 0.
        // If scroll, we skip what we already accepted.

        const currentLoaded = isScroll ? loadedCount : 0;

        // If we already reached the user-selected limit for this page, stop.
        if (isScroll && currentLoaded >= productsPerPage) {
          setInternalLoading(false);
          return;
        }

        // Calculate the global offset
        // Global Page 1: offsets 0..119 (for limit 120)
        // Global Page 2: offsets 120..239
        //
        // For API:
        // We want to fetch a batch of BATCH_SIZE (20).
        // The global offset for the START of this batch is:
        // ((page - 1) * productsPerPage) + currentLoaded

        const globalOffset = (page - 1) * productsPerPage + currentLoaded;

        // Calculate API Page number
        // API Page is 1-based.
        // API Per Page is BATCH_SIZE (20).
        // So, which API page starts at globalOffset?
        // apiPage = floor(globalOffset / BATCH_SIZE) + 1

        const apiPage = Math.floor(globalOffset / BATCH_SIZE) + 1;

        const params = {
          page: apiPage,
          limit: BATCH_SIZE, // Always fetch small batches
        };

        if (selectedMainCategory) params.main_category_id = selectedMainCategory;
        if (selectedSubCategory) params.sub_category_id = selectedSubCategory;
        if (selectedBrand) {
          params.brand_id = selectedBrand;
        }
        if (search) params.search = search;

        // Price params
        const minP = searchParams.get('min_price');
        const maxP = searchParams.get('max_price');
        // Filter locally in memory usually, but if API supports it:
        // params.min_price = minP; params.max_price = maxP;
        // Current implementation uses local filtering for price range, preserving that logic
        // But updating the range state to match URL if present

        if (sortBy === 'name-asc') {
          params.ordering = 'name';
          params.sort_order = 'asc';
        } else if (sortBy === 'name-desc') {
          params.ordering = 'name';
          params.sort_order = 'desc';
        } else if (sortBy === 'created_at-asc') {
          params.ordering = 'created_at';
          params.sort_order = 'asc';
        } else if (sortBy === 'created_at-desc') {
          params.ordering = 'created_at';
          params.sort_order = 'desc';
        }

        const response = await productsAPI.getAll(params);

        if (response && response.data) {
          setTotalProducts(response.meta?.total || 0);

          if (isScroll) {
            setDisplayedProducts((prev) => {
              const existingIds = new Set(prev.map((p) => p.id));
              const uniqueProducts = response.data.filter((p) => !existingIds.has(p.id));
              return [...prev, ...uniqueProducts];
            });
          } else {
            setDisplayedProducts(response.data);
          }

          // Max Price Logic (Optional local calculation)
          let maxP = 0;
          response.data.forEach((p) => {
            const price = parseFloat(p.price) || 0;
            if (price > maxP) maxP = price;
          });
          if (maxP > 0) {
            setMaxPrice((prev) => Math.max(prev, maxP));
          }
        }
      } catch (err) {
        setError('حدث خطأ في تحميل المنتجات.');
      } finally {
        setLoading(false);
        setInternalLoading(false);
      }
    },
    [
      selectedMainCategory,
      selectedSubCategory,
      selectedBrand,
      search,
      sortBy,
      page,
      productsPerPage,
      loadedCount,
      searchParams, // Include searchParams to ensure we always read fresh price params
    ],
  );

  // Initial Fetch (Reset)
  useEffect(() => {
    fetchProducts(false);
  }, [
    selectedMainCategory,
    selectedSubCategory,
    selectedBrand,
    search,
    sortBy,
    page,
    productsPerPage,
  ]); // Dependencies that trigger a RESET

  // Sync Price Range from URL or default
  useEffect(() => {
    const min = searchParams.get('min_price') ? Number(searchParams.get('min_price')) : 0;
    const max = searchParams.get('max_price') ? Number(searchParams.get('max_price')) : 10000;
    setPriceRange([min, max]);
    setLocalPriceRange([min, max]);
  }, [searchParams]);

  // Scroll Listener
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 500 // Load more when 500px from bottom
      ) {
        // Only load if not loading, and we haven't reached the limit for this page yet
        if (
          !loading &&
          !internalLoading &&
          loadedCount < productsPerPage &&
          loadedCount < totalProducts
        ) {
          fetchProducts(true);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, internalLoading, loadedCount, productsPerPage, totalProducts, fetchProducts]);

  const filteredProducts = useMemo(() => {
    return displayedProducts.filter((p) => {
      const price = parseFloat(p.price) || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });
  }, [displayedProducts, priceRange]);

  const handleProductClick = (id) => navigate(`/products/${id}`);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 12, pb: 10 }}>
      <Container maxWidth="xl">
        <Grid container spacing={4}>
          {/* Main Content (Full Width) */}
          <Grid size={{ xs: 12 }}>
            {/* Header Bar */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                mb: 4,
                borderRadius: 4,
                bgcolor: alpha(theme.palette.background.paper, 0.6),
                backdropFilter: 'blur(20px)',
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                {/* Filter Button - Visible for ALL sizes */}
                <Button
                  variant="outlined"
                  startIcon={<FilterListIcon />}
                  sx={{ borderRadius: 3 }}
                  onClick={() => setFiltersOpen(true)}
                >
                  {t('تصفية المنتجات')}
                </Button>
                <Typography fontWeight={700} color="text.secondary">
                  {t('عرض')} {filteredProducts.length} {t('من')} {totalProducts} {t('منتج')}
                </Typography>
              </Stack>

              <Stack direction="row" alignItems="center" spacing={2}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ display: { xs: 'none', sm: 'block' } }}
                >
                  {t('ترتيب حسب:')}
                </Typography>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  size="small"
                  sx={{ borderRadius: 3, minWidth: 150, bgcolor: 'background.paper' }}
                >
                  <MenuItem value="created_at-desc">{t('الأحدث إضافة')}</MenuItem>
                  <MenuItem value="created_at-asc">{t('الأقدم إضافة')}</MenuItem>
                  <MenuItem value="name-asc">{t('الأبجدي (أ-ي)')}</MenuItem>
                  <MenuItem value="name-desc">{t('الأبجدي (ي-أ)')}</MenuItem>
                </Select>

                <Select
                  value={productsPerPage}
                  onChange={(e) => {
                    const val = e.target.value;
                    setProductsPerPage(val);
                    updateFilter('limit', val);
                    setPage(1);
                    updateFilter('page', '1');
                  }}
                  size="small"
                  sx={{ borderRadius: 3, minWidth: 100, bgcolor: 'background.paper' }}
                >
                  {[20, 40, 60, 80, 100, 120].map((num) => (
                    <MenuItem key={num} value={num}>
                      {num} {t('منتج')}
                    </MenuItem>
                  ))}
                </Select>

                <ToggleButtonGroup
                  size="small"
                  value={viewMode}
                  exclusive
                  onChange={(_, v) => v && setViewMode(v)}
                  sx={{ bgcolor: 'background.paper', borderRadius: 3 }}
                >
                  <ToggleButton value="grid">
                    <GridViewIcon fontSize="small" />
                  </ToggleButton>
                  <ToggleButton value="list">
                    <ViewListIcon fontSize="small" />
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            </Paper>

            {/* Products List */}
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                <CircularProgress />
              </Box>
            ) : (
              <>
                <Grid container spacing={{ xs: 2, md: 3 }} columns={60}>
                  {filteredProducts.map((product) => (
                    <Grid
                      size={{
                        xs: 30, // 2 items (60 / 30 = 2)
                        sm: viewMode === 'list' ? 60 : 30, // 2 items
                        md: viewMode === 'list' ? 60 : 20, // 3 items
                        lg: viewMode === 'list' ? 60 : 15, // 4 items (60 / 15 = 4)
                        xl: viewMode === 'list' ? 60 : 15, // 4 items (60 / 15 = 4)
                      }}
                      key={product.id}
                    >
                      <ProductCard
                        product={product}
                        variant={viewMode === 'list' ? 'horizontal' : 'default'}
                      />
                    </Grid>
                  ))}
                </Grid>

                {internalLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress size={30} />
                  </Box>
                )}

                {/* Pagination */}
                {totalProducts > productsPerPage && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6, mb: 2 }}>
                    <Pagination
                      count={Math.ceil(totalProducts / productsPerPage)}
                      page={page}
                      onChange={(e, value) => {
                        setPage(value);
                        updateFilter('page', value.toString());
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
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
              </>
            )}
          </Grid>
        </Grid>
      </Container>

      {/* Filter Drawer - Right Sided for Arabic (assumed direction) or End */}
      <Drawer
        anchor="right"
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 320, p: 2 },
        }}
      >
        <FiltersContent
          localSearch={localSearch}
          setLocalSearch={setLocalSearch}
          handleApplyFilters={handleApplyFilters}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
          localCategory={localCategory}
          setLocalCategory={setLocalCategory}
          allMainCategories={allMainCategories}
          localBrand={localBrand}
          setLocalBrand={setLocalBrand}
          allBrands={allBrands}
          localPriceRange={localPriceRange}
          setLocalPriceRange={setLocalPriceRange}
          maxPrice={maxPrice}
          theme={theme}
          getLoc={getLoc}
          onCloseDrawer={() => setFiltersOpen(false)}
        />
      </Drawer>
    </Box>
  );
};

export default ShopProducts;
