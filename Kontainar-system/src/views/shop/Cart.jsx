import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  IconButton,
  Stack,
  TextField,
  Divider,
  Chip,
  Paper,
  Alert,
  useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  ShoppingBag as ShoppingBagIcon,
  LocalOffer as LocalOfferIcon,
  ArrowBack as ArrowBackIcon,
  ShoppingCartCheckout as CheckoutIcon,
} from '@mui/icons-material';
import { ProductContext } from '../../context/EcommerceContext';

/**
 * Cart Page
 * Full shopping cart page with item management and checkout link
 */

const Cart = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { cartItems, removeFromCart, incrementQuantity, decrementQuantity, setCartItems } =
    useContext(ProductContext);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);

  // Safe handling for cartItems
  const safeCartItems = cartItems || [];

  // Calculate totals
  const subtotal = safeCartItems.reduce((sum, item) => {
    const price = parseFloat(item.store_cost_price || item.price) || 0;
    return sum + price * item.quantity;
  }, 0);

  const taxRate = 0.15; // 15% VAT
  const tax = subtotal * taxRate;
  const shippingCost = subtotal > 500 ? 0 : 25; // Free shipping over 500 SAR
  const discount = couponDiscount;
  const total = subtotal + tax + shippingCost - discount;

  const handleApplyCoupon = () => {
    // Simple coupon validation - in production, validate against backend
    if (couponCode.toUpperCase() === 'SAVE10') {
      setCouponDiscount(subtotal * 0.1);
      setCouponError('');
    } else if (couponCode.toUpperCase() === 'SAVE20') {
      setCouponDiscount(subtotal * 0.2);
      setCouponError('');
    } else if (couponCode) {
      setCouponError(t('كود الخصم غير صالح'));
      setCouponDiscount(0);
    }
  };

  const handleRemoveItem = (itemId) => {
    removeFromCart(itemId);
  };

  const handleUpdateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      handleRemoveItem(itemId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity: newQuantity } : item)),
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  if (safeCartItems.length === 0) {
    return (
      <Box
        sx={{
          background: (theme) =>
            theme.palette.mode === 'dark'
              ? 'radial-gradient(circle at top, #020617 0, #020617 45%, #000 100%)'
              : 'radial-gradient(circle at top, #eff6ff 0, #f9fafb 40%, #ffffff 100%)',
          minHeight: '60vh',
          py: 8,
        }}
      >
        <Container maxWidth="md">
          <Card
            sx={{
              p: 6,
              textAlign: 'center',
              borderRadius: 4,
              boxShadow: '0 16px 40px rgba(15,23,42,0.12)',
            }}
          >
            <ShoppingBagIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
              {t('سلة التسوق فارغة')}
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
              لم تقم بإضافة أي منتجات إلى سلة التسوق بعد
            </Typography>
            <Button
              component={Link}
              to="/products"
              variant="contained"
              size="large"
              startIcon={<ArrowBackIcon />}
              sx={{
                borderRadius: 999,
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
              }}
            >
              {t('تصفح المنتجات')}
            </Button>
          </Card>
        </Container>
      </Box>
    );
  }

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
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
              سلة التسوق
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              {safeCartItems.length} {safeCartItems.length === 1 ? t('منتج') : t('منتجات')}
            </Typography>
          </Box>
          <Button
            color="error"
            variant="outlined"
            onClick={handleClearCart}
            startIcon={<DeleteIcon />}
            sx={{ borderRadius: 999, textTransform: 'none' }}
          >
            {t('إفراغ السلة')}
          </Button>
        </Stack>

        <Grid container spacing={4}>
          {/* Cart Items */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={2}>
              {safeCartItems.map((item) => {
                const name = item.name?.ar || item.name?.en || item.name || t('منتج');
                const price = parseFloat(item.store_cost_price || item.price) || 0;
                const comparePrice = parseFloat(item.compare_price) || 0;
                const image =
                  item.image ||
                  item.main_image?.url ||
                  item.main_image ||
                  '/images/placeholder-product.png';
                const itemTotal = price * item.quantity;

                return (
                  <Card
                    key={item.cartItemKey || item.id}
                    sx={{
                      borderRadius: 3,
                      boxShadow: '0 4px 20px rgba(15,23,42,0.08)',
                      overflow: 'hidden',
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Grid container spacing={3} alignItems="center">
                        {/* Product Image */}
                        <Grid size={{ xs: 12, sm: 3 }}>
                          <CardMedia
                            component="img"
                            image={image}
                            alt={name}
                            sx={{
                              width: '100%',
                              height: 120,
                              objectFit: 'cover',
                              borderRadius: 2,
                            }}
                          />
                        </Grid>

                        {/* Product Info */}
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 700,
                              mb: 1,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {name}
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{ fontWeight: 600, color: 'primary.main' }}
                          >
                            {price.toLocaleString('ar-EG')} {t('ر.س')}
                          </Typography>
                        </Grid>

                        {/* Quantity Controls */}
                        <Grid size={{ xs: 12, sm: 3 }}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="center"
                            spacing={1}
                          >
                            <IconButton
                              size="small"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                              sx={{
                                border: `1px solid ${theme.palette.divider}`,
                                borderRadius: 1,
                              }}
                            >
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                            <TextField
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateQuantity(item.id, parseInt(e.target.value) || 1)
                              }
                              inputProps={{ min: 1, style: { textAlign: 'center' } }}
                              sx={{ width: 60 }}
                              size="small"
                            />
                            <IconButton
                              size="small"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                              sx={{
                                border: `1px solid ${theme.palette.divider}`,
                                borderRadius: 1,
                              }}
                            >
                              <AddIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        </Grid>

                        {/* Item Total & Remove */}
                        <Grid size={{ xs: 12, sm: 2 }}>
                          <Stack alignItems="flex-end" spacing={1}>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {itemTotal.toLocaleString('ar-EG')} {t('ر.س')}
                            </Typography>
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => handleRemoveItem(item.id)}
                              sx={{ opacity: 0.7, '&:hover': { opacity: 1 } }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>

            {/* Continue Shopping */}
            <Button
              component={Link}
              to="/products"
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              sx={{
                mt: 3,
                borderRadius: 999,
                textTransform: 'none',
              }}
            >
              {t('متابعة التسوق')}
            </Button>
          </Grid>

          {/* Order Summary */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: '0 16px 40px rgba(15,23,42,0.12)',
                position: 'sticky',
                top: 100,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                  {t('ملخص الطلب')}
                </Typography>

                {/* Coupon Input */}
                <Stack direction="row" spacing={1} mb={3}>
                  <TextField
                    placeholder={t('كود الخصم')}
                    size="small"
                    fullWidth
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    InputProps={{
                      startAdornment: <LocalOfferIcon color="action" sx={{ mr: 1 }} />,
                      sx: { borderRadius: 2 },
                    }}
                  />
                  <Button
                    variant="outlined"
                    onClick={handleApplyCoupon}
                    sx={{ borderRadius: 2, minWidth: 80 }}
                  >
                    {t('تطبيق')}
                  </Button>
                </Stack>
                {couponError && (
                  <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                    {couponError}
                  </Alert>
                )}
                {couponDiscount > 0 && (
                  <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
                    {t('تم تطبيق الخصم بنجاح!')}
                  </Alert>
                )}

                <Divider sx={{ my: 2 }} />

                {/* Price Breakdown */}
                <Stack spacing={1.5}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('المجموع الفرعي')}</Typography>
                    <Typography fontWeight={500}>
                      {subtotal.toLocaleString('ar-EG')} {t('ر.س')}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('الضريبة (15%)')}</Typography>
                    <Typography fontWeight={500}>
                      {tax.toLocaleString('ar-EG')} {t('ر.س')}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('الشحن')}</Typography>
                    <Typography
                      fontWeight={500}
                      color={shippingCost === 0 ? 'success.main' : 'inherit'}
                    >
                      {shippingCost === 0
                        ? t('مجاني')
                        : `${shippingCost.toLocaleString('ar-EG')} ${t('ر.س')}`}
                    </Typography>
                  </Stack>
                  {couponDiscount > 0 && (
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="success.main">{t('الخصم')}</Typography>
                      <Typography fontWeight={500} color="success.main">
                        -{couponDiscount.toLocaleString('ar-EG')} {t('ر.س')}
                      </Typography>
                    </Stack>
                  )}
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Stack direction="row" justifyContent="space-between" mb={3}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {t('الإجمالي')}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    {total.toLocaleString('ar-EG')} {t('ر.س')}
                  </Typography>
                </Stack>

                {/* Free Shipping Notice */}
                {subtotal < 500 && (
                  <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
                    {t('أضف {} ر.س للحصول على شحن مجاني!').replace(
                      '{}',
                      (500 - subtotal).toLocaleString('ar-EG'),
                    )}
                  </Alert>
                )}

                <Button
                  component={Link}
                  to="/checkout"
                  variant="contained"
                  size="large"
                  fullWidth
                  startIcon={<CheckoutIcon />}
                  sx={{
                    borderRadius: 999,
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    textTransform: 'none',
                    boxShadow: '0 8px 20px rgba(59,130,246,0.3)',
                  }}
                >
                  {t('إتمام الشراء')}
                </Button>

                {/* Payment Methods */}
                <Stack direction="row" spacing={1} justifyContent="center" mt={2}>
                  <Typography variant="caption" color="text.secondary">
                    {t('نقبل: كاش - بطاقات ائتمان - تحويل بنكي')}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Cart;
