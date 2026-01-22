import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Drawer,
  Box,
  Typography,
  Stack,
  IconButton,
  Button,
  CardMedia,
  Badge,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  ShoppingCartCheckout as CheckoutIcon,
  ShoppingBag as ShoppingBagIcon,
} from '@mui/icons-material';
import { ProductContext } from '../../context/EcommerceContext';

/**
 * CartDrawer Component
 * Slide-out cart preview from the side
 */

const CartDrawer = ({ open, onClose }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { cartItems, removeFromCart, incrementQuantity, decrementQuantity, setCartItems } =
    useContext(ProductContext);

  // Calculate totals - handle undefined cartItems
  const safeCartItems = cartItems || [];

  const subtotal = safeCartItems.reduce((sum, item) => {
    const price = parseFloat(item.store_cost_price || item.price) || 0;
    return sum + price * item.quantity;
  }, 0);

  const itemCount = safeCartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleUpdateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity: newQuantity } : item)),
    );
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 400 },
          maxWidth: '100vw',
        },
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box
          sx={{
            p: 2,
            borderBottom: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <ShoppingBagIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {t('سلة التسوق')}
            </Typography>
            <Badge badgeContent={itemCount} color="primary" />
          </Stack>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Cart Items */}
        <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2 }}>
          {safeCartItems.length === 0 ? (
            <Stack
              alignItems="center"
              justifyContent="center"
              spacing={2}
              sx={{ height: '100%', textAlign: 'center' }}
            >
              <ShoppingBagIcon sx={{ fontSize: 60, color: 'text.secondary' }} />
              <Typography variant="h6" color="text.secondary">
                {t('السلة فارغة')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('أضف منتجات للبدء في التسوق')}
              </Typography>
              <Button
                component={Link}
                to="/products"
                variant="contained"
                onClick={onClose}
                sx={{ borderRadius: 999, mt: 2 }}
              >
                {t('تصفح المنتجات')}
              </Button>
            </Stack>
          ) : (
            <Stack spacing={2}>
              {safeCartItems.map((item) => {
                const name = item.name?.ar || item.name?.en || item.name || t('منتج');
                const price = parseFloat(item.store_cost_price || item.price) || 0;
                const image =
                  item.image ||
                  item.options?.image ||
                  item.options?.main_image?.url ||
                  item.options?.main_image ||
                  item.main_image?.url ||
                  item.main_image ||
                  '/images/placeholder-product.png';

                return (
                  <Box
                    key={item.cartItemKey || item.id}
                    sx={{
                      display: 'flex',
                      gap: 2,
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: 'background.paper',
                      border: `1px solid ${theme.palette.divider}`,
                    }}
                  >
                    {/* Image */}
                    <CardMedia
                      component="img"
                      image={image}
                      alt={name}
                      sx={{
                        width: 70,
                        height: 70,
                        borderRadius: 1.5,
                        objectFit: 'cover',
                      }}
                    />

                    {/* Info */}
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          mb: 0.5,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {name}
                      </Typography>
                      <Typography variant="body2" color="primary" fontWeight={600}>
                        {price.toLocaleString('ar-EG')} ر.س
                      </Typography>

                      {/* Quantity Controls */}
                      <Stack direction="row" alignItems="center" spacing={0.5} mt={1}>
                        <IconButton
                          size="small"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          sx={{
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 1,
                            width: 28,
                            height: 28,
                          }}
                        >
                          <RemoveIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                        <Typography
                          sx={{
                            minWidth: 32,
                            textAlign: 'center',
                            fontWeight: 600,
                          }}
                        >
                          {item.quantity}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          sx={{
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 1,
                            width: 28,
                            height: 28,
                          }}
                        >
                          <AddIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => removeFromCart(item.id)}
                          sx={{ ml: 'auto' }}
                        >
                          <DeleteIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Stack>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>

        {/* Footer */}
        {safeCartItems.length > 0 && (
          <Box
            sx={{
              p: 2,
              borderTop: `1px solid ${theme.palette.divider}`,
              bgcolor: 'background.paper',
            }}
          >
            <Stack direction="row" justifyContent="space-between" mb={2}>
              <Typography variant="body1" color="text.secondary">
                {t('المجموع الفرعي')}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {subtotal.toLocaleString('ar-EG')} ر.س
              </Typography>
            </Stack>

            <Typography variant="caption" color="text.secondary" display="block" mb={2}>
              {t('جميع الاسعار المعروض شامله الضريبة')}
            </Typography>

            <Stack spacing={1.5}>
              <Button
                component={Link}
                to="/checkout"
                variant="contained"
                fullWidth
                startIcon={<CheckoutIcon />}
                onClick={onClose}
                sx={{
                  borderRadius: 999,
                  py: 1.25,
                  fontWeight: 600,
                  textTransform: 'none',
                  boxShadow: '0 8px 20px rgba(59,130,246,0.3)',
                }}
              >
                {t('إتمام الشراء')}
              </Button>
              <Button
                component={Link}
                to="/cart"
                variant="outlined"
                fullWidth
                onClick={onClose}
                sx={{
                  borderRadius: 999,
                  py: 1.25,
                  textTransform: 'none',
                }}
              >
                {t('عرض السلة')}
              </Button>
            </Stack>
          </Box>
        )}
      </Box>
    </Drawer>
  );
};

export default CartDrawer;
