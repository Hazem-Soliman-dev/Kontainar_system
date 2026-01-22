import { useContext } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardMedia,
  Grid,
  Button,
  IconButton,
  Stack,
  useTheme,
  alpha,
} from '@mui/material';
import {
  DeleteOutline as DeleteIcon,
  ShoppingCartOutlined as CartIcon,
  Favorite as FavoriteIcon,
} from '@mui/icons-material';
import { ProductContext } from '../../../context/EcommerceContext/index.jsx';
import { useTranslation } from 'react-i18next';

/**
 * Wishlist
 * صفحة المفضلة بتصميم عصري (Premium Grid)
 */

const Wishlist = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { addToCart, wishList, removeFromWishList } = useContext(ProductContext);

  // Use wishList from context directly
  const wishlistItems = wishList || [];

  const handleRemove = (productId) => {
    if (removeFromWishList) {
      removeFromWishList(productId);
    }
  };

  const handleClear = () => {
    if (removeFromWishList) {
      wishlistItems.forEach((item) => removeFromWishList(item.id));
    }
  };

  return (
    <Box sx={{ minHeight: '80vh' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
        <Box>
          <Typography variant="h4" fontWeight={900} sx={{ mb: 1 }}>
            {t('قائمة الرغبات')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('المنتجات التي حفظتها للشراء لاحقاً')}
          </Typography>
        </Box>
        {wishlistItems.length > 0 && (
          <Button
            color="error"
            variant="outlined"
            startIcon={<DeleteIcon />}
            onClick={handleClear}
            sx={{ borderRadius: 999 }}
          >
            {t('افراغ القائمة')}
          </Button>
        )}
      </Stack>

      {wishlistItems.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 15, bgcolor: 'background.paper', borderRadius: 8 }}>
          <Box
            sx={{
              p: 3,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main',
              borderRadius: '50%',
              display: 'inline-flex',
              mb: 3,
            }}
          >
            <FavoriteIcon sx={{ fontSize: 60 }} />
          </Box>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            {t('قائمة مفضلتك فارغة')}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4, maxWidth: 400, mx: 'auto' }}>
            {t('يبدو أنك لم تعجب بأي منتج بعد. تصفح المتجر واجمع المنتجات التي تحبها هنا.')}
          </Typography>
          <Button
            component={Link}
            to="/products"
            variant="contained"
            size="large"
            sx={{ borderRadius: 999, fontWeight: 700, px: 6 }}
          >
            {t('تصفح المتجر')}
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {wishlistItems.map((item) => (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={item.id}>
              <Card
                sx={{
                  borderRadius: 6,
                  overflow: 'hidden',
                  position: 'relative',
                  bgcolor: 'background.paper',
                  boxShadow: 'none',
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  transition: '0.3s',
                  '&:hover': { transform: 'translateY(-5px)', boxShadow: theme.shadows[10] },
                  '&:hover .actions': { opacity: 1, transform: 'translateY(0)' },
                }}
              >
                <Box sx={{ position: 'relative', pt: '100%' }}>
                  <CardMedia
                    component="img"
                    image={
                      item.image ||
                      item.main_image?.url ||
                      item.main_image ||
                      '/images/placeholder-product.png'
                    }
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                  <IconButton
                    size="small"
                    onClick={() => handleRemove(item.id)}
                    sx={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      bgcolor: 'background.paper',
                      '&:hover': { bgcolor: 'error.main', color: 'white' },
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>

                <Box sx={{ p: 3 }}>
                  <Typography fontWeight={700} sx={{ mb: 1, height: 48, overflow: 'hidden' }}>
                    {item.name?.ar || item.name?.en || item.name}
                  </Typography>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" color="primary.main" fontWeight={900}>
                      {(parseFloat(item.store_cost_price) > 0
                        ? parseFloat(item.store_cost_price)
                        : parseFloat(item.branch_price) > 0
                        ? parseFloat(item.branch_price)
                        : parseFloat(item.price || 0)
                      ).toLocaleString()}{' '}
                      {t('ر.س')}
                    </Typography>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<CartIcon />}
                      onClick={() => addToCart(item.id, item)}
                      sx={{ borderRadius: 2, minWidth: 40 }}
                    >
                      {t('شراء')}
                    </Button>
                  </Stack>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Wishlist;
