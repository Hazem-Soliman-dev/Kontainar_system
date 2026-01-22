import { useContext, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Stack,
  IconButton,
  Chip,
  Box,
  Tooltip,
  useTheme,
  Grid,
} from '@mui/material';
import {
  FavoriteBorder as FavoriteIcon,
  Favorite as FavoriteFilledIcon,
  ShoppingCart as CartIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { ProductContext } from '../../context/EcommerceContext';

/**
 * ProductCard Component
 * Reusable product card with wishlist, cart, and quick view actions
 */

const ProductCard = memo(
  ({
    product,
    variant = 'default', // 'default', 'compact', 'horizontal'
    showQuickView = true,
    showWishlist = true,
    showAddToCart = true,
    onQuickView,
  }) => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { addToCart, wishList, toggleWishlist } = useContext(ProductContext);

    // Handle undefined context
    const safeWishList = wishList || [];

    // Extract product data with fallbacks
    const name = product?.name?.ar || product?.name?.en || product?.name || t('منتج');
    const image =
      product?.main_image?.url ||
      product?.main_image ||
      product?.image ||
      '/images/placeholder-product.png';
    // Calculate Price and Discount (Unified Logic)
    // User requested store_cost_price preferred
    const basePrice = parseFloat(product?.store_cost_price || product?.price) || 0;
    const comparePriceRaw = parseFloat(product?.compare_price) || 0;

    // 1. Check for Active Special Offer
    let activeOffer = null;

    if (product?.special_offers && Array.isArray(product.special_offers)) {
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
    if (!activeOffer && product?.bundle_offers && Array.isArray(product.bundle_offers)) {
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
      productDiscount = parseFloat(product?.discount) || 0;
      discountType = product?.discount_type || 'percentage';
    }

    let finalPrice = basePrice;
    let originalPrice = basePrice;
    let discountPercent = 0;

    if (productDiscount > 0) {
      originalPrice = basePrice;
      if (discountType === 'percentage') {
        finalPrice = basePrice - basePrice * (productDiscount / 100);
        discountPercent = Math.round(productDiscount);
      } else {
        finalPrice = basePrice - productDiscount;
        discountPercent = Math.round((productDiscount / basePrice) * 100);
      }
    } else if (comparePriceRaw > basePrice) {
      originalPrice = comparePriceRaw;
      finalPrice = basePrice;
      discountPercent = Math.round(((originalPrice - finalPrice) / originalPrice) * 100);
    }

    // Ensure prices are non-negative
    finalPrice = Math.max(0, finalPrice);

    const isInWishlist = safeWishList.some((item) => item.id === product?.id);
    // User confirmed field is 'stock'. Ensure we parse it safely.
    const stockQty = parseInt(product?.stock) || 0;
    const inStock = stockQty > 0;

    const handleAddToCart = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (addToCart && product) {
        await addToCart(product.id, {
          quantity: 1,
          options: {},
          name,
          price: finalPrice,
          compare_price: comparePriceRaw,
          image,
          maxQuantity: stockQty,
        });
      }
    };

    const handleToggleWishlist = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (toggleWishlist && product) {
        toggleWishlist(product);
      }
    };

    const handleQuickView = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (onQuickView && product) {
        onQuickView({ ...product, price: finalPrice, originalPrice }); // Pass calculated prices
      }
    };

    if (variant === 'horizontal') {
      return (
        <Card
          component={Link}
          to={`/products/${product?.id}`}
          sx={{
            display: 'flex',
            borderRadius: 3,
            textDecoration: 'none',
            transition: 'all 0.25s ease',
            '&:hover': {
              transform: 'translateX(-4px)',
              boxShadow: theme.shadows[8],
            },
          }}
        >
          <CardMedia
            component="img"
            image={image}
            alt={name}
            sx={{
              width: 140,
              height: 'auto', // Allow height to adjust
              minHeight: 140,
              objectFit: 'contain',
            }}
            onError={(e) => {
              e.target.src = '/images/placeholder-product.png';
            }}
          />
          <CardContent sx={{ flex: 1, p: 2 }}>
            <Grid container spacing={2} alignItems="center" sx={{ height: '100%' }}>
              {/* Col 1: Name and Price */}
              <Grid
                size={{ xs: 12, sm: 4, md: 3 }}
                sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    mb: 1,
                    lineHeight: 1.3,
                  }}
                >
                  {name}
                </Typography>

                <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 'auto' }}>
                  <Stack direction="column" spacing={0.5}>
                    {discountPercent > 0 && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ textDecoration: 'line-through', fontWeight: 600 }}
                      >
                        {originalPrice.toLocaleString('ar-EG')} ر.س
                      </Typography>
                    )}
                    <Typography variant="h6" color="primary" fontWeight={700}>
                      {finalPrice.toLocaleString('ar-EG')} ر.س
                    </Typography>
                  </Stack>

                  {/* Wishlist Button - Next to price */}
                  {showWishlist && (
                    <IconButton
                      size="small"
                      onClick={handleToggleWishlist}
                      sx={{
                        color: isInWishlist ? 'error.main' : 'action.active',
                        bgcolor: isInWishlist ? 'error.50' : 'transparent',
                        '&:hover': {
                          bgcolor: isInWishlist ? 'error.100' : 'action.hover',
                          color: 'error.main',
                        },
                      }}
                    >
                      {isInWishlist ? <FavoriteFilledIcon /> : <FavoriteIcon />}
                    </IconButton>
                  )}
                </Stack>
              </Grid>

              {/* Col 2: Description (Text Only) */}
              <Grid size={{ xs: 12, sm: 8, md: 9 }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'horizontal',
                    overflow: 'hidden',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-line',
                  }}
                >
                  {(() => {
                    const desc =
                      product.description?.ar ||
                      product.description?.en ||
                      (typeof product.description === 'string' ? product.description : '') ||
                      product.short_description?.ar ||
                      product.short_description?.en ||
                      product.short_description ||
                      '';

                    // Improved HTML strip:
                    // 1. Replace <br> and </p> etc with newlines to preserve structure
                    // 2. Strip all tags
                    // 3. Decode entities (basic)
                    let cleanText = desc
                      .replace(/<br\s*\/?>/gi, '\n')
                      .replace(/<\/p>/gi, '\n')
                      .replace(/<[^>]+>/g, '')
                      .replace(/&nbsp;/g, ' ')
                      .replace(/&amp;/g, '&')
                      .replace(/&quot;/g, '"')
                      .replace(/&lt;/g, '<')
                      .replace(/&gt;/g, '>');

                    return cleanText.trim();
                  })()}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      );
    }

    if (variant === 'compact') {
      return (
        <Card
          component={Link}
          to={`/products/${product?.id}`}
          sx={{
            borderRadius: 2,
            textDecoration: 'none',
            transition: 'all 0.2s ease',
            '&:hover': {
              boxShadow: theme.shadows[4],
            },
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <CardMedia
              component="img"
              image={image}
              alt={name}
              sx={{ height: 150, objectFit: 'cover' }}
              onError={(e) => {
                e.target.src = '/images/placeholder-product.png';
              }}
            />
          </Box>
          <CardContent sx={{ p: 1.5 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                display: '-webkit-box',
                WebkitLineClamp: 1,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {name}
            </Typography>
            <Stack direction="row" alignItems="baseline" spacing={0.5}>
              {discountPercent > 0 && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ textDecoration: 'line-through' }}
                >
                  {originalPrice.toLocaleString('ar-EG')} ر.س
                </Typography>
              )}
              <Typography variant="body2" color="primary" fontWeight={700}>
                {finalPrice.toLocaleString('ar-EG')} ر.س
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      );
    }

    // Extract Second Image for Hover Effect
    const secondImage =
      product?.images && product.images.length > 0
        ? typeof product.images[0] === 'string'
          ? product.images[0]
          : product.images[0]?.url
        : null;

    // Extract Main Category Name
    const categoryName =
      product?.main_category?.name?.ar ||
      product?.main_category?.name?.en ||
      product?.main_category?.name ||
      '';
    const categoryId = product?.main_category?.id || product?.main_category_id;

    const handleCategoryClick = (e) => {
      if (categoryId) {
        e.preventDefault();
        e.stopPropagation();
        navigate(`/products?main_category_id=${categoryId}`);
      }
    };

    // Default variant
    return (
      <Card
        sx={{
          borderRadius: 4,
          textDecoration: 'none',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          position: 'relative',
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: theme.shadows[8],
            borderColor: 'primary.main',
            '& .product-actions': {
              opacity: 1,
              transform: 'translateY(0)',
            },
            '& .hover-image': {
              opacity: 1,
            },
            '& .main-image': {
              opacity: secondImage ? 0 : 1, // Hide main image if second exists, or keep if not
            },
          },
        }}
      >
        {/* Cover Link for Product Details */}
        <Box
          component={Link}
          to={`/products/${product?.id}`}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 1, // Base interactive layer
          }}
        />

        {/* Image Container */}
        <Box sx={{ position: 'relative', pt: '100%', overflow: 'hidden', bgcolor: 'action.hover' }}>
          {/* Main Image */}
          <CardMedia
            component="img"
            image={image}
            alt={name}
            className="main-image"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'opacity 0.5s ease',
            }}
            onError={(e) => {
              e.target.src = '/images/placeholder-product.png';
            }}
          />

          {/* Second Image (Hover) */}
          {secondImage && (
            <CardMedia
              component="img"
              image={secondImage}
              alt={name}
              className="hover-image"
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0,
                transition: 'opacity 0.5s ease',
              }}
            />
          )}

          {/* Badges */}
          <Stack
            direction="row"
            spacing={0.5}
            sx={{
              position: 'absolute',
              top: 12,
              left: 12,
              zIndex: 2,
            }}
          >
            {discountPercent > 0 && (
              <Chip
                label={`- ${discountPercent}%`}
                size="small"
                color="error"
                sx={{ fontWeight: 700, fontSize: '0.75rem', height: 24 }}
              />
            )}
            {!inStock && (
              <Chip
                label={t('نفذ')}
                size="small"
                sx={{ bgcolor: 'error.dark', color: 'white', fontWeight: 600, height: 24 }}
              />
            )}
          </Stack>

          {/* Quick Actions - zIndex > 1 to sit above cover link */}
          <Stack
            className="product-actions"
            direction="row"
            spacing={1}
            sx={{
              position: 'absolute',
              bottom: 16,
              left: '50%',
              transform: 'translate(-50%, 20px)',
              opacity: 0,
              transition: 'all 0.3s ease',
              zIndex: 3, // Higher than category
            }}
          >
            {showWishlist && (
              <Tooltip title={isInWishlist ? t('إزالة من المفضلة') : t('إضافة للمفضلة')}>
                <IconButton
                  size="small"
                  onClick={handleToggleWishlist}
                  sx={{
                    bgcolor: 'background.paper',
                    color: isInWishlist ? 'error.main' : 'text.primary',
                    boxShadow: theme.shadows[2],
                    '&:hover': { bgcolor: 'action.hover', color: 'error.main' },
                    width: 36,
                    height: 36,
                  }}
                >
                  {isInWishlist ? (
                    <FavoriteFilledIcon fontSize="small" />
                  ) : (
                    <FavoriteIcon fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
            )}
            {showQuickView && onQuickView && (
              <Tooltip title={t('معاينة سريعة')}>
                <IconButton
                  size="small"
                  onClick={handleQuickView}
                  sx={{
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                    boxShadow: theme.shadows[2],
                    '&:hover': { bgcolor: 'action.hover', color: 'primary.main' },
                    width: 36,
                    height: 36,
                  }}
                >
                  <ViewIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {showAddToCart && inStock && (
              <Tooltip title={t('أضف للسلة')}>
                <IconButton
                  size="small"
                  onClick={handleAddToCart}
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'white',
                    boxShadow: 2,
                    '&:hover': { bgcolor: 'primary.dark' },
                    width: 36,
                    height: 36,
                  }}
                >
                  <CartIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Box>

        {/* Content */}
        <CardContent
          sx={{
            p: 2.5,
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            textAlign: 'center',
            position: 'relative', // Context for children
            pointerEvents: 'none', // Allow clicks to pass to cover link (except for children with pointerEvents: auto)
          }}
        >
          {/* Category - Interactive */}
          {categoryName && (
            <Typography
              variant="caption"
              color="text.secondary"
              component="span"
              onClick={handleCategoryClick}
              sx={{
                mb: 0.5,
                display: 'inline-block',
                cursor: categoryId ? 'pointer' : 'default',
                '&:hover': { color: categoryId ? 'primary.main' : 'text.secondary' },
                position: 'relative',
                zIndex: 2, // Above cover link
                pointerEvents: 'auto', // Re-enable clicks
              }}
            >
              {categoryName}
            </Typography>
          )}

          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 800,
              fontSize: '1.1rem',
              mb: 1.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: 52,
              lineHeight: 1.3,
            }}
          >
            {name}
          </Typography>

          <Box sx={{ mt: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {discountPercent > 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  textDecoration: 'line-through',
                  mb: 0.5,
                  fontSize: '0.9rem',
                  opacity: 0.7,
                }}
              >
                {originalPrice.toLocaleString('ar-EG')} ر.س
              </Typography>
            )}
            <Typography variant="h6" color="primary" sx={{ fontWeight: 800, fontSize: '1.25rem' }}>
              {finalPrice.toLocaleString('ar-EG')} ر.س
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  },
);

ProductCard.displayName = 'ProductCard';

export default ProductCard;
