import React, { useEffect, useState, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Chip,
  Stack,
  Divider,
  CircularProgress,
  Alert,
  Paper,
  IconButton,
  Breadcrumbs,
  Card,
  CardContent,
  CardMedia,
  TextField,
  Tabs,
  Tab,
  Rating,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slide,
  Avatar,
  Fab,
  Tooltip,
  Snackbar,
} from '@mui/material';
import {
  ShoppingCartOutlined as ShoppingCartOutlinedIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Favorite as FavoriteIcon,
  Share as ShareIcon,
  Security as SecurityIcon,
  CheckCircle as CheckCircleIcon,
  CreditCard as CreditCardIcon,
  NavigateNext as NavigateNextIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Verified as VerifiedIcon,
  Info as InfoIcon,
  Description as DescriptionIcon,
  Reviews as ReviewsIcon,
  KeyboardArrowLeft as KeyboardArrowLeftIcon,
  KeyboardArrowRight as KeyboardArrowRightIcon,
  Close as CloseIcon,
  Fullscreen as FullscreenIcon,
} from '@mui/icons-material';
import { styled, alpha } from '@mui/material/styles';
import { ProductContext } from '../../context/EcommerceContext';
import productsAPI from '../../api/main-store/products';
import authAPI from '../../api/auth';

// Custom styled components

const StyledTabs = styled(Tabs)(({ theme }) => ({
  borderBottom: `1px solid ${theme.palette.divider}`,
  '& .MuiTabs-indicator': {
    backgroundColor: theme.palette.primary.main,
    height: 3,
  },
}));

const StyledTab = styled(Tab)(({ theme }) => ({
  textTransform: 'none',
  minWidth: 120,
  fontWeight: theme.typography.fontWeightMedium,
  fontSize: '0.95rem',
  marginRight: theme.spacing(2),
  color: theme.palette.text.secondary,
  '&:hover': {
    color: theme.palette.primary.main,
    opacity: 1,
  },
  '&.Mui-selected': {
    color: theme.palette.primary.main,
    fontWeight: theme.typography.fontWeightSemiBold,
  },
}));

const ProductImageContainer = styled(Box)(({ theme }) => ({
  position: 'relative',
  borderRadius: 3,
  overflow: 'hidden',
  backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
  aspectRatio: '1',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  border: `1px solid ${theme.palette.divider}`,
  '&:hover': {
    transform: 'scale(1.01)',
    boxShadow: theme.shadows[8],
    '& .product-zoom-icon': {
      opacity: 1,
      transform: 'scale(1)',
    },
  },
}));

const ThumbnailImage = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ theme, active }) => ({
  position: 'relative',
  borderRadius: 2,
  overflow: 'hidden',
  cursor: 'pointer',
  border: active ? `3px solid ${theme.palette.primary.main}` : `2px solid ${theme.palette.divider}`,
  transition: 'all 0.3s ease',
  opacity: active ? 1 : 0.7,
  transform: active ? 'scale(1.05)' : 'scale(1)',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    opacity: 1,
    transform: 'scale(1.05)',
  },
}));

const QuantityButton = styled(IconButton)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.spacing(0.5),
  width: 40,
  height: 40,
  '&:hover': {
    backgroundColor: theme.palette.primary.main,
    color: 'white',
  },
}));

const ColorOption = styled(Box)(({ theme, color, selected, disabled }) => ({
  width: 40,
  height: 40,
  borderRadius: '50%',
  backgroundColor: color,
  cursor: disabled ? 'not-allowed' : 'pointer',
  border: selected
    ? `3px solid ${theme.palette.primary.main}`
    : `2px solid ${theme.palette.divider}`,
  opacity: disabled ? 0.4 : 1,
  transition: 'all 0.2s ease',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '&:hover': {
    borderColor: disabled ? theme.palette.divider : theme.palette.primary.main,
    transform: disabled ? 'none' : 'scale(1.1)',
  },
}));

const SizeOption = styled(Button)(({ theme, selected }) => ({
  minWidth: 50,
  height: 40,
  borderRadius: theme.spacing(1),
  border: `1px solid ${selected ? theme.palette.primary.main : theme.palette.divider}`,
  color: selected ? theme.palette.primary.main : theme.palette.text.primary,
  backgroundColor: selected ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
  '&:hover': {
    backgroundColor: selected
      ? alpha(theme.palette.primary.main, 0.15)
      : theme.palette.action.hover,
    borderColor: theme.palette.primary.main,
  },
}));

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const StyledRating = styled(Rating)(() => ({
  '& .MuiRating-icon': {
    color: '#facc15',
  },
}));

const ProductCardWrapper = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  borderRadius: theme.spacing(2),
  overflow: 'hidden',
  boxShadow: '0 16px 40px rgba(15,23,42,0.12)',
  transition: 'all 0.25s ease',
  cursor: 'pointer',
  '&:hover': {
    transform: 'translateY(-6px)',
    boxShadow: '0 20px 50px rgba(15,23,42,0.25)',
  },
}));

const GalleryModal = styled(Dialog)(() => ({
  '& .MuiDialog-paper': {
    maxWidth: '90vw',
    maxHeight: '90vh',
    backgroundColor: 'transparent',
    boxShadow: 'none',
  },
}));

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const { t } = useTranslation();
  const { addToCart, cartItems, wishList, toggleWishlist } = useContext(ProductContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tabValue, setTabValue] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [reviews, setReviews] = useState([]);

  // Review System State
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleReviewSubmit = async () => {
    if (!userRating) return;

    try {
      setLoading(true);
      const user = authAPI.getStoredUser();

      // API Call to submit review
      await productsAPI.addReview(id, {
        rating: userRating,
        comment: userComment,
        name: user?.name || t('زائر'),
        user_id: user?.id || null, // Optional, depending on backend reqs
      });

      setReviewSuccess(true);
      setUserRating(0);
      setUserComment('');
    } catch (err) {
      console.error('Error submitting review:', err);
      setErrorMessage(err.message || t('حدث خطأ في إرسال التقييم'));
      setReviewError(true);
    } finally {
      setLoading(false);
    }
  };

  const isInCart = cartItems?.some((item) => item.id === parseInt(id)) || false;
  const isWishlist = wishList?.some((item) => item.id === parseInt(id)) || false;

  useEffect(() => {
    let isMounted = true;

    const fetchProductDetails = async () => {
      try {
        if (isMounted) {
          setLoading(true);
        }
        const response = await productsAPI.getById(id);

        if (!isMounted) return;

        if (response && response.data) {
          const productData = response.data;
          setProduct(productData);

          // Set default selections
          if (productData.options && productData.options.length > 0) {
            const colorOption = productData.options.find((opt) => opt.code === 'COLOR');
            if (colorOption && colorOption.values && colorOption.values.length > 0) {
              setSelectedColor(colorOption.values[0].id);
            }

            const sizeOption = productData.options.find((opt) => opt.code === 'SIZE');
            if (sizeOption && sizeOption.values && sizeOption.values.length > 0) {
              setSelectedSize(sizeOption.values[0].id);
            }
          }

          // Fetch Related Products (Brand Based)
          // Prioritize brand_id, fallback to main_category_id if no brand
          const brandId = productData.brand_id || productData.brand?.id;
          const relatedParams = { limit: 4 };

          if (brandId) {
            relatedParams.brand_id = brandId;
          } else if (productData.main_category?.id) {
            relatedParams.main_category_id = productData.main_category.id;
          }

          const relatedResponse = await productsAPI.getAll(relatedParams);

          if (!isMounted) return;

          if (relatedResponse && relatedResponse.data) {
            setRelatedProducts(relatedResponse.data.filter((p) => p.id !== parseInt(id)));
          }

          // Fetch Similar Products (Formula/Combination Based)
          // Look for 'formula' field or option
          let formula = productData.formula || productData.combination;
          if (!formula && productData.options) {
            // Check common option codes for Formula/Combination
            const formulaOpt = productData.options.find((opt) =>
              [
                'FORMULA',
                'COMBINATION',
                'MIXTURE',
                'FLAVOR_PROFILE',
                'COMPOSITION',
                'PROPERTIES',
                'MATERIAL',
              ].includes(opt.code),
            );
            if (formulaOpt && formulaOpt.values && formulaOpt.values.length > 0) {
              formula = formulaOpt.values[0].id; // Assuming filtering by ID is better if it's an option value
            }
          }

          if (formula) {
            const similarResponse = await productsAPI.getAll({
              formula: formula, // Backend should handle this param
              limit: 4,
            });
            if (isMounted && similarResponse && similarResponse.data) {
              setSimilarProducts(similarResponse.data.filter((p) => p.id !== parseInt(id)));
            }
          }

          // Set reviews from API data if available, otherwise empty array
          if (
            productData.reviews &&
            Array.isArray(productData.reviews) &&
            productData.reviews.length > 0
          ) {
            setReviews(productData.reviews);
          } else {
            setReviews([]);
          }
        }
      } catch (err) {
        if (!isMounted) return;
        // eslint-disable-next-line no-console
        console.error('Error fetching product:', err);
        // Show more specific error message
        const errorMessage = err.message || t('حدث خطأ في تحميل المنتج');
        setError(errorMessage);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchProductDetails();
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleQuantityChange = (newValue) => {
    if (newValue < 1) return;
    if (product?.stock_quantity !== null && newValue > product.stock_quantity) return;
    setQuantity(newValue);
  };

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      // Calculate selected options
      const selectedOptions = {};
      if (selectedColor) selectedOptions.color = selectedColor;
      if (selectedSize) selectedOptions.size = selectedSize;

      const storePrice = parseFloat(product.store_cost_price) || 0;
      const finalPrice = storePrice > 0 ? storePrice : parseFloat(product.price) || 0;

      await addToCart(product.id, {
        quantity,
        options: selectedOptions,
        name: product.name?.ar || product.name?.en || product.name,
        price: finalPrice,
        compare_price: product.compare_price,
        image: product.main_image?.url || product.main_image,
        maxQuantity: product.stock_quantity,
      });

      setOpenDialog(true);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error adding to cart:', error);
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  const handleToggleWishlist = () => {
    if (toggleWishlist && product) {
      toggleWishlist(product);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: product?.name?.ar || product?.name?.en || product?.name || 'منتج',
          text: `Check out ${
            product?.name?.ar || product?.name?.en || product?.name || 'منتج'
          } on our store`,
          url: window.location.href,
        })
        .catch((err) => {
          // eslint-disable-next-line no-console
          console.error('Error sharing:', err);
        });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert(t('تم نسخ رابط المنتج للحافظة'));
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleImageClick = (index) => {
    setSelectedImage(index);
  };

  const handleOpenGallery = (index = 0) => {
    setGalleryIndex(index);
    setGalleryOpen(true);
  };

  const handleCloseGallery = () => {
    setGalleryOpen(false);
  };

  const handlePrevImage = () => {
    setGalleryIndex((prev) => (prev > 0 ? prev - 1 : (product?.images?.length || 1) - 1));
  };

  const handleNextImage = () => {
    setGalleryIndex((prev) => (prev < (product?.images?.length || 1) - 1 ? prev + 1 : 0));
  };

  const calculateTotalPrice = () => {
    if (!product) return 0;

    const storePrice = parseFloat(product.store_cost_price) || 0;
    const basePrice = storePrice > 0 ? storePrice : parseFloat(product.price) || 0;
    let total = basePrice * quantity;

    // Add option price modifiers
    if (selectedColor && product.options) {
      const colorOption = product.options.find((opt) => opt.code === 'COLOR');
      if (colorOption) {
        const colorValue = colorOption.values?.find((v) => v.id === selectedColor);
        if (colorValue?.priceModifier) {
          total += parseFloat(colorValue.priceModifier) * quantity;
        }
      }
    }

    if (selectedSize && product.options) {
      const sizeOption = product.options.find((opt) => opt.code === 'SIZE');
      if (sizeOption) {
        const sizeValue = sizeOption.values?.find((v) => v.id === selectedSize);
        if (sizeValue?.priceModifier) {
          total += parseFloat(sizeValue.priceModifier) * quantity;
        }
      }
    }

    return total.toFixed(2);
  };

  const getSelectedOptionName = (optionType, optionId) => {
    if (!product?.options) return '';

    const option = product.options.find((opt) => opt.code === optionType);
    if (!option?.values) return '';

    const value = option.values.find((v) => v.id === optionId);
    return value?.valueAr || value?.valueEn || '';
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '80vh',
          background: (theme) =>
            theme.palette.mode === 'dark'
              ? 'radial-gradient(circle at top, #020617 0, #020617 45%, #000 100%)'
              : 'radial-gradient(circle at top, #eff6ff 0, #f9fafb 40%, #ffffff 100%)',
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error || t('المنتج غير موجود أو تم حذفه')}
        </Alert>
        <Stack direction="row" spacing={2}>
          <Button component={Link} to="/products" variant="contained" size="large">
            {t('العودة للمنتجات')}
          </Button>
          <Button component={Link} to="/" variant="outlined">
            {t('العودة للرئيسية')}
          </Button>
        </Stack>
      </Container>
    );
  }

  const name = product.name?.ar || product.name?.en || product.name || t('بدون اسم');
  // استخدام سعر المتجر (store_cost_price) إذا كان متوفراً، وإلا السعر العادي
  // Calculate Price and Discount (Unified Logic including Special Offers)
  const storePrice = parseFloat(product.store_cost_price) || 0;
  const basePrice = storePrice > 0 ? storePrice : parseFloat(product.price) || 0;
  const comparePriceRaw = parseFloat(product.compare_price) || 0;

  // 1. Check for Active Special Offer
  let activeOffer = null;

  // Debug Logging
  // Debug Logging removed

  if (product.special_offers && Array.isArray(product.special_offers)) {
    const now = new Date();
    // Normalize time to ignore hours for simpler comparison if needed, or keep full timestamp.
    // Generally 'YYYY-MM-DD' from backend implies 00:00:00 start and maybe 23:59:59 end?
    // Assuming standard comparison.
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
  let discount_value = 0;

  if (productDiscount > 0) {
    oldPrice = basePrice;
    if (discountType === 'percentage') {
      finalPrice = basePrice - basePrice * (productDiscount / 100);
      discount_value = Math.round(productDiscount);
    } else {
      finalPrice = basePrice - productDiscount;
      discount_value = Math.round((productDiscount / basePrice) * 100);
    }
  } else if (comparePriceRaw > basePrice) {
    oldPrice = comparePriceRaw;
    finalPrice = basePrice;
    discount_value = Math.round(((oldPrice - finalPrice) / oldPrice) * 100);
  }

  // Ensure prices are non-negative
  finalPrice = Math.max(0, finalPrice);

  const price = finalPrice;
  const discount = discount_value;

  // const oldPrice is already set above
  const rating = parseFloat(product.rating) || 0;
  const reviewsCount = product.reviews_count || 0;
  // Image Handling Logic
  const mainImg = product.main_image?.url || product.main_image;
  const otherImgs = Array.isArray(product.images)
    ? product.images.map((img) => img.url || img)
    : [];
  const combinedImages = [mainImg, ...otherImgs].filter(Boolean);
  const uniqueImages = [...new Set(combinedImages)];
  const images = uniqueImages.length > 0 ? uniqueImages : ['/images/placeholder-product.png'];
  const categoryName = product.main_category?.name?.ar || product.main_category?.name || t('عام');

  // Mock data for demo (can be replaced with real data from API)
  const isBestSeller = product.featured || false;

  // Check if product is available (Active & Enabled)
  // Backend now returns inactive products, so we must check here.
  const isAvailable = product.status === 'active' && product.enabled; // Default to true if fields missing? No, safer to check explicit match.
  // Actually, let's treat 'active' as the only valid status.
  const isProductActive = product.status === 'active' && Boolean(product.enabled);
  const stock = parseInt(product.stock) || 0;
  const isSellingFast = stock > 0 && stock < 20;
  const peopleViewing = Math.floor(Math.random() * 20) + 5;
  const peopleInCart = Math.floor(Math.random() * 60) + 10;

  const colorOption = product.options?.find((opt) => opt.code === 'COLOR');
  const sizeOption = product.options?.find((opt) => opt.code === 'SIZE');

  return (
    <Box
      sx={{
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'radial-gradient(circle at top, #020617 0, #020617 45%, #000 100%)'
            : 'radial-gradient(circle at top, #eff6ff 0, #f9fafb 40%, #ffffff 100%)',
        py: 4,
        minHeight: '100vh',
      }}
    >
      <Container maxWidth="xl">
        {/* Breadcrumb */}
        <Breadcrumbs
          sx={{ mb: 3 }}
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            {t('الرئيسية')}
          </Link>
          <Link to="/products" style={{ textDecoration: 'none', color: 'inherit' }}>
            {t('المنتجات')}
          </Link>
          <Typography color="text.primary">{name}</Typography>
        </Breadcrumbs>

        {/* Main Product Section */}
        <Grid container spacing={4}>
          {/* Product Images */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={2}>
              {/* Main Image Slider */}
              <ProductImageContainer>
                {/* Images */}
                <Box sx={{ position: 'relative', width: '100%', height: '100%' }} dir="ltr">
                  {images.map((img, index) => (
                    <Box
                      key={index}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        transition: 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)',
                        transform: `translateX(${(index - selectedImage) * 100}%)`,
                        zIndex: index === selectedImage ? 1 : 0, // Ensure active image is on top (though transform handles position)
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={img}
                        alt={name}
                        onClick={() => handleOpenGallery(index)}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          p: 4,
                          cursor: 'zoom-in',
                        }}
                        onError={(e) => {
                          e.target.src = '/images/placeholder-product.png';
                        }}
                      />
                    </Box>
                  ))}
                </Box>

                {/* Navigation Arrows */}
                {images.length > 1 && (
                  <>
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage((prev) => (prev > 0 ? prev - 1 : images.length - 1));
                      }}
                      sx={{
                        position: 'absolute',
                        left: 16,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        bgcolor: 'rgba(255,255,255,0.1)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
                        color: theme.palette.mode === 'dark' ? 'white' : 'grey.800',
                        width: 48,
                        height: 48,
                        transition: 'all 0.3s ease',
                        zIndex: 2,
                        '&:hover': {
                          bgcolor: 'rgba(255,255,255,0.25)',
                          transform: 'translateY(-50%) scale(1.1)',
                          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.25)',
                        },
                      }}
                    >
                      <KeyboardArrowLeftIcon fontSize="large" />
                    </IconButton>

                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage((prev) => (prev < images.length - 1 ? prev + 1 : 0));
                      }}
                      sx={{
                        position: 'absolute',
                        right: 16,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        bgcolor: 'rgba(255,255,255,0.1)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
                        color: theme.palette.mode === 'dark' ? 'white' : 'grey.800',
                        width: 48,
                        height: 48,
                        transition: 'all 0.3s ease',
                        zIndex: 2,
                        '&:hover': {
                          bgcolor: 'rgba(255,255,255,0.25)',
                          transform: 'translateY(-50%) scale(1.1)',
                          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.25)',
                        },
                      }}
                    >
                      <KeyboardArrowRightIcon fontSize="large" />
                    </IconButton>
                  </>
                )}

                {/* Zoom Icon */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 24,
                    right: 24,
                    zIndex: 2,
                    opacity: 0,
                    transform: 'scale(0.8)',
                    transition: 'all 0.3s ease',
                    '.MuiBox-root:hover &': { opacity: 1, transform: 'scale(1)' },
                  }}
                >
                  <Tooltip title={t('تكبير الصورة')}>
                    <Fab
                      size="small"
                      onClick={() => handleOpenGallery(selectedImage)}
                      sx={{
                        bgcolor: 'rgba(255,255,255,0.1)',
                        backdropFilter: 'blur(10px)',
                        boxShadow: 'none',
                        color: theme.palette.mode === 'dark' ? 'white' : 'grey.800',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' },
                      }}
                    >
                      <FullscreenIcon />
                    </Fab>
                  </Tooltip>
                </Box>

                {/* Badges */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 24,
                    left: 24,
                    zIndex: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                  }}
                >
                  {discount > 0 && (
                    <Chip
                      label={
                        discountType === 'fixed'
                          ? `${t('خصم')} ${productDiscount} ${t('ر.س')}`
                          : `${t('خصم')} ${discount}%`
                      }
                      size="medium"
                      color="error"
                      sx={{
                        borderRadius: 3,
                        fontWeight: 700,
                        height: 32,
                        backdropFilter: 'blur(4px)',
                        boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)',
                      }}
                    />
                  )}
                  {product.featured && (
                    <Chip
                      label={t('محص')}
                      icon={<VerifiedIcon sx={{ '&&': { color: '#fbbf24' } }} />}
                      size="medium"
                      sx={{
                        bgcolor: 'rgba(15, 23, 42, 0.9)',
                        color: 'white',
                        borderRadius: 3,
                        fontWeight: 700,
                        height: 32,
                        backdropFilter: 'blur(4px)',
                      }}
                    />
                  )}
                  {!isProductActive && (
                    <Chip
                      label={t('غير متوفر')}
                      color="error"
                      size="medium"
                      sx={{
                        borderRadius: 3,
                        fontWeight: 700,
                        height: 32,
                        backdropFilter: 'blur(4px)',
                      }}
                    />
                  )}
                </Box>
              </ProductImageContainer>
              {/* Thumbnails Slider */}
              {images.length > 1 && (
                <Stack
                  direction="row"
                  spacing={2}
                  justifyContent="center"
                  alignItems="center"
                  sx={{
                    overflowX: 'auto',
                    py: 1,
                    px: 1,
                    scrollBehavior: 'smooth',
                    '&::-webkit-scrollbar': { height: 4 },
                    '&::-webkit-scrollbar-thumb': {
                      bgcolor: 'rgba(0,0,0,0.1)',
                      borderRadius: 4,
                    },
                    '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
                  }}
                >
                  {images.map((image, index) => (
                    <ThumbnailImage
                      key={index}
                      active={selectedImage === index}
                      onClick={() => setSelectedImage(index)}
                      sx={{
                        minWidth: 80,
                        width: 80,
                        height: 80,
                        borderRadius: 3,
                        boxShadow:
                          selectedImage === index
                            ? '0 0 0 2px ' + theme.palette.primary.main
                            : 'none',
                        transform: selectedImage === index ? 'translateY(-2px)' : 'none',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={image}
                        alt={`thumb-${index}`}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </ThumbnailImage>
                  ))}
                </Stack>
              )}
            </Stack>
          </Grid>

          {/* Product Info */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={3}>
              {/* Header */}
              <Box>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{ mb: 1.5, flexWrap: 'wrap', gap: 1 }}
                >
                  {isBestSeller && (
                    <Chip
                      label={t('الأكثر مبيعاً')}
                      size="small"
                      sx={{
                        bgcolor: 'success.main',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        borderRadius: 999,
                      }}
                    />
                  )}
                  {isSellingFast && (
                    <Chip
                      label={t('يُباع بسرعة!')}
                      size="small"
                      sx={{
                        bgcolor: 'warning.main',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        borderRadius: 999,
                      }}
                    />
                  )}
                  <Chip
                    label={categoryName}
                    size="small"
                    variant="outlined"
                    sx={{ borderRadius: 999 }}
                  />
                </Stack>

                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    mb: 1.5,
                    lineHeight: 1.2,
                    fontSize: { xs: '1.75rem', md: '2rem' },
                  }}
                >
                  {name}
                </Typography>

                {/* Rating */}
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <StyledRating value={rating} readOnly precision={0.5} size="small" />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {rating.toFixed(1)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    ({reviewsCount} {t('تقييم')})
                  </Typography>
                </Stack>

                {/* Social Proof */}
                {isSellingFast && (
                  <Typography
                    variant="body2"
                    sx={{ color: 'warning.main', fontWeight: 600, mb: 1 }}
                  >
                    {t('يُباع بسرعة!')} {peopleInCart} {t('شخص لديهم هذا المنتج في سلة التسوق.')}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                  {peopleViewing} {t('شخص يشاهدون هذا المنتج الآن')}
                </Typography>
              </Box>

              {/* Price */}
              <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                {!isProductActive && (
                  <Alert severity="warning" variant="filled" sx={{ mb: 2, borderRadius: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                      {t('هذا المنتج غير متوفر حالياً (معطل أو غير نشط)')}
                    </Typography>
                  </Alert>
                )}
                <Stack direction="row" spacing={2} alignItems="baseline" sx={{ mb: 1 }}>
                  {oldPrice > price && (
                    <Typography
                      variant="h5"
                      sx={{
                        textDecoration: 'line-through',
                        color: 'text.secondary',
                        fontWeight: 500,
                        opacity: 0.7,
                      }}
                    >
                      {oldPrice.toLocaleString('ar-EG')} {t('ر.س')}
                    </Typography>
                  )}
                  <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    {price.toLocaleString('ar-EG')} {t('ر.س')}
                  </Typography>
                </Stack>
                {discount > 0 && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      label={
                        discountType === 'fixed'
                          ? `${t('خصم')} ${productDiscount} ${t('ر.س')}`
                          : `${t('خصم')} ${discount}%`
                      }
                      size="small"
                      sx={{
                        bgcolor: 'error.main',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '0.875rem',
                      }}
                    />
                    <Typography variant="body1" sx={{ color: 'success.main', fontWeight: 600 }}>
                      {t('توفير')} {((oldPrice - price) * quantity).toLocaleString('ar-EG')}{' '}
                      {t('ر.س')}
                    </Typography>
                  </Stack>
                )}
              </Box>

              {/* Options */}
              {colorOption && (
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {colorOption.nameAr || colorOption.nameEn}:
                    </Typography>
                    {selectedColor && (
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {getSelectedOptionName('COLOR', selectedColor)}
                      </Typography>
                    )}
                  </Stack>
                  <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                    {colorOption.values?.map((color) => (
                      <Tooltip key={color.id} title={color.valueAr || color.valueEn}>
                        <ColorOption
                          color={color.code || '#ccc'}
                          selected={selectedColor === color.id}
                          onClick={() => setSelectedColor(color.id)}
                          sx={{
                            width: 48,
                            height: 48,
                            border:
                              selectedColor === color.id
                                ? `3px solid ${theme.palette.primary.main}`
                                : '2px solid',
                            borderColor:
                              selectedColor === color.id
                                ? theme.palette.primary.main
                                : theme.palette.divider,
                          }}
                        >
                          {selectedColor === color.id && (
                            <CheckCircleIcon
                              sx={{
                                fontSize: 20,
                                color: 'white',
                                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
                              }}
                            />
                          )}
                        </ColorOption>
                      </Tooltip>
                    ))}
                  </Stack>
                </Box>
              )}

              {sizeOption && (
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {sizeOption.nameAr || sizeOption.nameEn}:
                    </Typography>
                    {selectedSize && (
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {getSelectedOptionName('SIZE', selectedSize)}
                      </Typography>
                    )}
                    <Button
                      size="small"
                      variant="text"
                      sx={{ textTransform: 'none', ml: 'auto' }}
                      onClick={() => {
                        // TODO: Open size guide dialog
                      }}
                    >
                      {t('اعثر على مقاسك')}
                    </Button>
                  </Stack>
                  <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                    {sizeOption.values?.map((size) => (
                      <SizeOption
                        key={size.id}
                        selected={selectedSize === size.id}
                        onClick={() => setSelectedSize(size.id)}
                        variant="outlined"
                        sx={{
                          minWidth: 60,
                          height: 48,
                          fontSize: '0.95rem',
                          fontWeight: 600,
                        }}
                      >
                        {size.valueAr || size.valueEn}
                      </SizeOption>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Quantity */}
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
                  {t('الكمية')}
                </Typography>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 2,
                      overflow: 'hidden',
                    }}
                  >
                    <QuantityButton
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                      sx={{ borderRadius: 0 }}
                    >
                      <RemoveIcon fontSize="small" />
                    </QuantityButton>
                    <TextField
                      value={quantity}
                      onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                      inputProps={{ min: 1, max: stock || 999 }}
                      sx={{
                        width: 80,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 0,
                          border: 'none',
                          '& fieldset': { border: 'none' },
                        },
                      }}
                      size="small"
                    />
                    <QuantityButton
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={
                        (product.stock_quantity && quantity >= product.stock_quantity) ||
                        !isProductActive
                      }
                      sx={{ borderRadius: 0 }}
                    >
                      <AddIcon fontSize="small" />
                    </QuantityButton>
                  </Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('متوفر')}: {product.stock_quantity || 'غير محدد'}
                  </Typography>
                </Stack>
              </Box>

              {/* Total Price */}
              {quantity > 1 && (
                <Box sx={{ p: 2, borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    {t('إجمالي السعر')}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    {calculateTotalPrice()} {t('ر.س')}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    ({quantity} × {price.toLocaleString('ar-EG')} {t('ر.س')})
                  </Typography>
                </Box>
              )}

              {/* Action Buttons */}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  startIcon={<ShoppingCartOutlinedIcon />}
                  onClick={handleAddToCart}
                  disabled={isInCart || !isProductActive}
                  sx={{
                    borderRadius: 2,
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 700,
                    textTransform: 'none',
                    boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
                    '&:hover': {
                      boxShadow: '0 6px 16px rgba(59,130,246,0.4)',
                    },
                  }}
                >
                  {isInCart
                    ? t('في السلة')
                    : `${t('إضافة للسلة')} - ${(price * quantity).toLocaleString('ar-EG')} ${t(
                        'ر.س',
                      )}`}
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  onClick={handleBuyNow}
                  disabled={!isProductActive}
                  sx={{
                    borderRadius: 2,
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    textTransform: 'none',
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                    },
                  }}
                >
                  {t('شراء الآن')}
                </Button>
              </Stack>

              {/* Payment Options */}
              <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  {t('خيارات الدفع')}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <CreditCardIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t('دفع آمن مع بطاقات الائتمان')}
                  </Typography>
                </Stack>
              </Box>

              {/* Secondary Actions */}
              <Stack direction="row" spacing={1.5} flexWrap="wrap">
                <Button
                  variant="outlined"
                  startIcon={isWishlist ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  onClick={handleToggleWishlist}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    borderColor: isWishlist ? 'error.main' : 'divider',
                    color: isWishlist ? 'error.main' : 'inherit',
                    '&:hover': {
                      borderColor: 'error.main',
                      bgcolor: 'error.50',
                    },
                  }}
                >
                  {isWishlist ? t('إزالة من المفضلة') : t('إضافة للمفضلة')}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ShareIcon />}
                  onClick={handleShare}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                  }}
                >
                  {t('مشاركة')}
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<InfoIcon />}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                  }}
                >
                  {t('سؤال')}
                </Button>
              </Stack>

              {/* Shipping & Policies */}
              <Box sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                  {t('التوصيل والإرجاع')}
                </Typography>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                      {t('التوصيل')}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {t(
                        'شحن مجاني للطلبات فوق 200 ر.س. التوصيل خلال 3-6 أيام (محلي)، 12-26 يوم (دولي).',
                      )}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                      {t('الإرجاع')}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {t(
                        'إمكانية الإرجاع خلال 30 يوم من الشراء. يجب أن يكون المنتج في حالته الأصلية.',
                      )}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      pt: 1,
                      borderTop: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <SecurityIcon color="primary" />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {t('ضمان الجودة والدفع الآمن')}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </Stack>
          </Grid>
        </Grid>

        {/* Product Details Tabs */}
        <Box sx={{ mt: 6 }}>
          <StyledTabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
          >
            <StyledTab icon={<DescriptionIcon />} label={t('الوصف')} />
            <StyledTab icon={<InfoIcon />} label={t('التفاصيل')} />
            <StyledTab icon={<ReviewsIcon />} label={`${t('التقييمات')} (${reviews.length})`} />
          </StyledTabs>

          <Box sx={{ mt: 3 }}>
            {tabValue === 0 && (
              <Paper sx={{ p: 4, borderRadius: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
                  {t('وصف المنتج')}
                </Typography>
                <Box
                  sx={{
                    '& p': {
                      mb: 2,
                      lineHeight: 1.8,
                      fontSize: '1.05rem',
                    },
                    '& ul, & ol': {
                      pl: 3,
                      mb: 2,
                      '& li': {
                        mb: 1,
                        lineHeight: 1.8,
                      },
                    },
                    '& h3, & h4': {
                      fontWeight: 700,
                      mb: 1.5,
                      mt: 3,
                    },
                  }}
                >
                  {product.description?.ar ? (
                    <div dangerouslySetInnerHTML={{ __html: product.description.ar }} />
                  ) : product.description?.en ? (
                    <div dangerouslySetInnerHTML={{ __html: product.description.en }} />
                  ) : typeof product.description === 'string' ? (
                    <div dangerouslySetInnerHTML={{ __html: product.description }} />
                  ) : (
                    <Typography variant="body1" sx={{ lineHeight: 1.8, color: 'text.secondary' }}>
                      {product.short_description?.ar ||
                        product.short_description?.en ||
                        product.short_description ||
                        t('لا يوجد وصف متاح لهذا المنتج.')}
                    </Typography>
                  )}
                </Box>

                {/* Features Section if available */}
                {product.specifications && (
                  <Box sx={{ mt: 4, pt: 3, borderTop: `1px solid ${theme.palette.divider}` }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                      {t('المميزات')}
                    </Typography>

                    {(() => {
                      const specs = product.specifications;
                      let specList = [];

                      // Helper to safely get localized strings
                      const getLocalized = (val) => {
                        if (!val) return '';
                        if (typeof val === 'object') {
                          return val.ar || val.en || '';
                        }
                        return String(val);
                      };

                      if (Array.isArray(specs)) {
                        specList = specs.map((spec) => {
                          if (typeof spec === 'string') return { value: spec };
                          if (typeof spec === 'object' && spec !== null) {
                            // Try multiple common keys for name/key and value
                            const name = getLocalized(
                              spec.name || spec.key || spec.label || spec.arName || spec.enName,
                            );

                            let valRaw =
                              spec.value ||
                              spec.val ||
                              spec.content ||
                              spec.arValue ||
                              spec.enValue;

                            let value = '';

                            if (Array.isArray(valRaw)) {
                              // If value is an array (e.g. multiple selected options), join them
                              value = valRaw
                                .map((v) => getLocalized(v))
                                .filter(Boolean)
                                .join('، ');
                            } else {
                              value = getLocalized(valRaw);
                            }

                            return { name, value };
                          }
                          return { value: JSON.stringify(spec) };
                        });
                      } else if (typeof specs === 'object' && specs !== null) {
                        // Handle Key-Value object
                        specList = Object.entries(specs).map(([key, val]) => ({
                          name: key, // Or try to localize key if needed, but usually keys are technical
                          value: getLocalized(val),
                        }));
                      } else if (typeof specs === 'string') {
                        specList = [{ value: specs }];
                      }

                      if (specList.length === 0) return null;

                      return (
                        <Stack spacing={1.5}>
                          {specList.map((spec, index) => {
                            const showName = spec.name && spec.name !== 'undefined';

                            return (
                              <Stack
                                key={index}
                                direction="row"
                                spacing={1.5}
                                alignItems="flex-start"
                              >
                                <CheckCircleIcon
                                  sx={{
                                    color: 'success.main',
                                    fontSize: 20,
                                    mt: 0.5,
                                    flexShrink: 0,
                                  }}
                                />
                                <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
                                  {showName && (
                                    <Box component="span" sx={{ fontWeight: 700, ml: 0.5 }}>
                                      {spec.name} :{' '}
                                    </Box>
                                  )}
                                  {spec.value}
                                </Typography>
                              </Stack>
                            );
                          })}
                        </Stack>
                      );
                    })()}
                  </Box>
                )}
              </Paper>
            )}
            {tabValue === 1 && (
              <Paper sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  {t('تفاصيل المنتج')}
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      {t('الفئة')}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {categoryName}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      {t('المعرف')}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      #{product.id}
                    </Typography>
                  </Grid>
                  {selectedColor && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="subtitle2" color="text.secondary">
                        {t('اللون المختار')}
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        {getSelectedOptionName('COLOR', selectedColor)}
                      </Typography>
                    </Grid>
                  )}
                  {selectedSize && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="subtitle2" color="text.secondary">
                        {t('الحجم المختار')}
                      </Typography>
                      <Typography variant="body1" sx={{ mb: 2 }}>
                        {getSelectedOptionName('SIZE', selectedSize)}
                      </Typography>
                    </Grid>
                  )}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      {t('التوفر')}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {product.stock_quantity
                        ? `${product.stock_quantity} ${t('قطعة')}`
                        : t('متوفر')}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            )}
            {tabValue === 2 && (
              <Paper sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  {t('تقييمات العملاء')} ({reviews.length})
                </Typography>

                {/* Add Review Form */}
                <Box
                  sx={{
                    mb: 4,
                    p: 3,
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                    {t('أضف تقييمك')}
                  </Typography>
                  <Stack spacing={2}>
                    <Box>
                      <Typography component="legend" variant="caption" color="text.secondary">
                        {t('اختر التقييم')}
                      </Typography>
                      <StyledRating
                        name="user-rating"
                        value={userRating}
                        onChange={(event, newValue) => {
                          setUserRating(newValue);
                        }}
                      />
                    </Box>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      placeholder={t('شاركنا رأيك في المنتج...')}
                      value={userComment}
                      onChange={(e) => setUserComment(e.target.value)}
                      variant="outlined"
                      sx={{ bgcolor: 'background.paper' }}
                    />
                    <Button
                      variant="contained"
                      onClick={handleReviewSubmit}
                      disabled={!userRating}
                      sx={{ alignSelf: 'flex-start', px: 4, borderRadius: 2 }}
                    >
                      {t('نشر التقييم')}
                    </Button>
                  </Stack>
                </Box>
                <Divider sx={{ mb: 4 }} />

                {reviews.length > 0 ? (
                  <Stack spacing={3}>
                    {reviews.map((review) => (
                      <Box
                        key={review.id}
                        sx={{ pb: 2, borderBottom: `1px solid ${theme.palette.divider}` }}
                      >
                        <Stack direction="row" spacing={2} alignItems="flex-start">
                          <Avatar sx={{ bgcolor: 'primary.main' }}>{review.user.charAt(0)}</Avatar>
                          <Box sx={{ flex: 1 }}>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                {review.user}
                              </Typography>
                              {review.verified && (
                                <VerifiedIcon sx={{ fontSize: 16, color: 'success.main' }} />
                              )}
                            </Stack>
                            <StyledRating
                              value={review.rating}
                              readOnly
                              size="small"
                              sx={{ mb: 1 }}
                            />
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              {review.comment}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(review.date).toLocaleDateString('ar-EG')}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    {t('لا توجد تقييمات بعد لهذا المنتج.')}
                  </Typography>
                )}
              </Paper>
            )}
          </Box>
        </Box>

        {/* Related Products (Brand) */}
        {relatedProducts.length > 0 && (
          <Box sx={{ mt: 6 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3, textAlign: 'center' }}>
              {t('منتجات ذات صلة')}
            </Typography>
            <Grid container spacing={3}>
              {relatedProducts.map((relatedProduct) => (
                <Grid key={relatedProduct.id} size={{ xs: 12, sm: 6, md: 3 }}>
                  <ProductCardWrapper onClick={() => navigate(`/products/${relatedProduct.id}`)}>
                    <CardMedia
                      component="img"
                      image={
                        relatedProduct.main_image?.url ||
                        relatedProduct.main_image ||
                        '/images/placeholder-product.png'
                      }
                      alt={
                        relatedProduct.name?.ar || relatedProduct.name?.en || relatedProduct.name
                      }
                      sx={{ height: 200, objectFit: 'contain' }}
                    />
                    <CardContent sx={{ flexGrow: 1, p: 2 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 600, mb: 1, lineHeight: 1.3 }}
                      >
                        {relatedProduct.name?.ar || relatedProduct.name?.en || relatedProduct.name}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        {(
                          parseFloat(relatedProduct.store_cost_price) ||
                          parseFloat(relatedProduct.price) ||
                          0
                        ).toLocaleString('ar-EG')}{' '}
                        {t('ر.س')}
                      </Typography>
                    </CardContent>
                  </ProductCardWrapper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Similar Products (Formula) */}
        {similarProducts.length > 0 && (
          <Box sx={{ mt: 6, mb: 8, pt: 6, borderTop: `1px solid ${theme.palette.divider}` }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3, textAlign: 'center' }}>
              {t('منتجات مشابهة')}
            </Typography>
            <Grid container spacing={3}>
              {similarProducts.map((simProduct) => (
                <Grid key={simProduct.id} size={{ xs: 12, sm: 6, md: 3 }}>
                  <ProductCardWrapper onClick={() => navigate(`/products/${simProduct.id}`)}>
                    <CardMedia
                      component="img"
                      image={
                        simProduct.main_image?.url ||
                        simProduct.main_image ||
                        '/images/placeholder-product.png'
                      }
                      alt={simProduct.name?.ar || simProduct.name?.en || simProduct.name}
                      sx={{ height: 200, objectFit: 'contain' }}
                    />
                    <CardContent sx={{ flexGrow: 1, p: 2 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 600, mb: 1, lineHeight: 1.3 }}
                      >
                        {simProduct.name?.ar || simProduct.name?.en || simProduct.name}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        {(
                          parseFloat(simProduct.store_cost_price) ||
                          parseFloat(simProduct.price) ||
                          0
                        ).toLocaleString('ar-EG')}{' '}
                        {t('ر.س')}
                      </Typography>
                    </CardContent>
                  </ProductCardWrapper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Gallery Modal */}
        <GalleryModal open={galleryOpen} onClose={handleCloseGallery}>
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconButton
              onClick={handleCloseGallery}
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                bgcolor: 'rgba(0,0,0,0.5)',
                color: 'white',
              }}
            >
              <CloseIcon />
            </IconButton>

            {images.length > 1 && (
              <>
                <IconButton
                  onClick={handlePrevImage}
                  sx={{
                    position: 'absolute',
                    left: 16,
                    bgcolor: 'rgba(0,0,0,0.5)',
                    color: 'white',
                  }}
                >
                  <KeyboardArrowLeftIcon />
                </IconButton>
                <IconButton
                  onClick={handleNextImage}
                  sx={{
                    position: 'absolute',
                    right: 16,
                    bgcolor: 'rgba(0,0,0,0.5)',
                    color: 'white',
                  }}
                >
                  <KeyboardArrowRightIcon />
                </IconButton>
              </>
            )}

            <Box
              component="img"
              src={images[galleryIndex]}
              alt={name}
              sx={{
                maxWidth: '90%',
                maxHeight: '90%',
                objectFit: 'contain',
                borderRadius: 2,
              }}
            />

            <Typography
              sx={{
                position: 'absolute',
                bottom: 16,
                left: '50%',
                transform: 'translateX(-50%)',
                bgcolor: 'rgba(0,0,0,0.7)',
                color: 'white',
                px: 2,
                py: 1,
                borderRadius: 1,
              }}
            >
              {galleryIndex + 1} / {images.length}
            </Typography>
          </Box>
        </GalleryModal>

        {/* Success Dialog */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          TransitionComponent={Transition}
        >
          <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
            <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
            {t('تمت إضافة المنتج للسلة!')}
          </DialogTitle>
          <DialogContent sx={{ textAlign: 'center' }}>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {t('تم إضافة')} &quot;{name}&quot; {t('بنجاح إلى سلة التسوق الخاصة بك.')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('الكمية')}: {quantity} | {t('الإجمالي')}: {calculateTotalPrice()} {t('ر.س')}
            </Typography>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
            <Button onClick={() => setOpenDialog(false)} variant="outlined">
              {t('متابعة التسوق')}
            </Button>
            <Button onClick={() => navigate('/cart')} variant="contained">
              {t('عرض السلة')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Success Snackbar */}
        <Snackbar
          open={reviewSuccess}
          autoHideDuration={6000}
          onClose={() => setReviewSuccess(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={() => setReviewSuccess(false)} severity="success" sx={{ width: '100%' }}>
            {t('تم نشر تقييمك بنجاح! شكراً لمشاركتك.')}
          </Alert>
        </Snackbar>

        {/* Error Snackbar */}
        <Snackbar
          open={reviewError}
          autoHideDuration={6000}
          onClose={() => setReviewError(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={() => setReviewError(false)} severity="error" sx={{ width: '100%' }}>
            {errorMessage}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default ProductDetails;
