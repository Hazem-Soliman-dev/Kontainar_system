import React, { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  IconButton,
  Grid,
  Typography,
  Stack,
  Button,
  Chip,
  Box,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Close as CloseIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as CartIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  OpenInNew as OpenIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { ProductContext } from '../../context/EcommerceContext';

/**
 * QuickViewModal Component
 * Quick product preview modal with add to cart
 */

const QuickViewModal = ({ open, onClose, product }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const { addToCart, wishList, toggleWishlist } = useContext(ProductContext);
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const safeWishList = wishList || [];
  const name = product?.name?.ar || product?.name?.en || product?.name || t('منتج');
  const price = parseFloat(product?.price) || 0;
  const comparePrice = parseFloat(product?.compare_price) || 0;
  const description =
    product?.description?.ar || product?.description?.en || product?.description || '';
  const image =
    product?.main_image?.url ||
    product?.main_image ||
    product?.image ||
    '/images/placeholder-product.png';
  const discount = comparePrice > price ? Math.round((1 - price / comparePrice) * 100) : 0;
  const isInWishlist = safeWishList.some((item) => item.id === product?.id);
  const inStock = product?.stock !== 0;

  const handleAddToCart = async () => {
    if (addToCart) {
      await addToCart(product.id, {
        name: product.name,
        price: product.price,
        image,
        quantity,
      });
      onClose();
    }
  };

  const handleToggleWishlist = () => {
    if (toggleWishlist) {
      toggleWishlist(product);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: fullScreen ? 0 : 3,
          overflow: 'hidden',
        },
      }}
    >
      <IconButton
        onClick={onClose}
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          zIndex: 1,
          bgcolor: 'rgba(255,255,255,0.9)',
          '&:hover': { bgcolor: 'white' },
        }}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent sx={{ p: 0 }}>
        <Grid container>
          {/* Image */}
          <Grid item xs={12} md={6}>
            <Box
              component="img"
              src={image}
              alt={name}
              sx={{
                width: '100%',
                height: { xs: 300, md: 400 },
                objectFit: 'cover',
              }}
              onError={(e) => {
                e.target.src = '/images/placeholder-product.png';
              }}
            />
          </Grid>

          {/* Content */}
          <Grid item xs={12} md={6}>
            <Box sx={{ p: 3 }}>
              {/* Badges */}
              <Stack direction="row" spacing={1} mb={2}>
                {discount > 0 && <Chip label={`-${discount}%`} size="small" color="error" />}
                {!inStock && <Chip label={t('نفذت الكمية')} size="small" color="default" />}
              </Stack>

              {/* Title */}
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                {name}
              </Typography>

              {/* Price */}
              <Stack direction="row" alignItems="baseline" spacing={1} mb={2}>
                <Typography variant="h4" color="primary" fontWeight={800}>
                  {price.toLocaleString('ar-EG')} ر.س
                </Typography>
                {discount > 0 && (
                  <Typography
                    variant="h6"
                    color="text.secondary"
                    sx={{ textDecoration: 'line-through' }}
                  >
                    {comparePrice.toLocaleString('ar-EG')} ر.س
                  </Typography>
                )}
              </Stack>

              {/* Description */}
              {description && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mb: 3,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {description}
                </Typography>
              )}

              {/* Quantity */}
              <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                <Typography>{t('الكمية:')}</Typography>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconButton
                    size="small"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    sx={{ border: `1px solid ${theme.palette.divider}` }}
                  >
                    <RemoveIcon fontSize="small" />
                  </IconButton>
                  <Typography sx={{ minWidth: 40, textAlign: 'center', fontWeight: 600 }}>
                    {quantity}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => setQuantity(quantity + 1)}
                    sx={{ border: `1px solid ${theme.palette.divider}` }}
                  >
                    <AddIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>

              {/* Actions */}
              <Stack spacing={2}>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    startIcon={<CartIcon />}
                    onClick={handleAddToCart}
                    disabled={!inStock}
                    sx={{
                      borderRadius: 999,
                      py: 1.5,
                      fontWeight: 600,
                      textTransform: 'none',
                    }}
                  >
                    {inStock ? t('أضف للسلة') : t('نفذت الكمية')}
                  </Button>
                  <IconButton
                    onClick={handleToggleWishlist}
                    sx={{
                      border: `1px solid ${theme.palette.divider}`,
                      color: isInWishlist ? 'error.main' : 'inherit',
                    }}
                  >
                    {isInWishlist ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  </IconButton>
                </Stack>

                <Button
                  component={Link}
                  to={`/products/${product.id}`}
                  variant="outlined"
                  fullWidth
                  endIcon={<OpenIcon />}
                  onClick={onClose}
                  sx={{
                    borderRadius: 999,
                    textTransform: 'none',
                  }}
                >
                  {t('عرض التفاصيل الكاملة')}
                </Button>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default QuickViewModal;
