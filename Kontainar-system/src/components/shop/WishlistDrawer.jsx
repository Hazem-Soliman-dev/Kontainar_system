import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import {
  Drawer,
  Box,
  Typography,
  Stack,
  IconButton,
  Button,
  Card,
  CardMedia,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  Favorite as FavoriteIcon,
  ShoppingCart as CartIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { ProductContext } from '../../context/EcommerceContext/index.jsx';

/**
 * WishlistDrawer
 * Sidebar drawer for wishlist items (similar to CartDrawer)
 */

const WishlistDrawer = ({ open, onClose }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { wishList, removeFromWishList, addToCart } = useContext(ProductContext);

  const safeWishList = wishList || [];

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    removeFromWishList(product.id);
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 400 },
          bgcolor: theme.palette.background.paper,
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <FavoriteIcon color="error" />
          <Typography variant="h6" fontWeight={700}>
            {t('المفضلة')}
          </Typography>
          <Box
            sx={{
              bgcolor: theme.palette.error.main,
              color: 'white',
              borderRadius: 999,
              px: 1,
              py: 0.25,
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            {safeWishList.length}
          </Box>
        </Stack>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Wishlist Items */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {safeWishList.length === 0 ? (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              py: 8,
            }}
          >
            <FavoriteIcon
              sx={{
                fontSize: 80,
                color: theme.palette.grey[300],
                mb: 2,
              }}
            />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {t('قائمة المفضلة فارغة')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {t('أضف منتجات للمفضلة لتتمكن من شرائها لاحقاً')}
            </Typography>
            <Button
              component={RouterLink}
              to="/products"
              variant="contained"
              onClick={onClose}
              sx={{ borderRadius: 999 }}
            >
              {t('تصفح المنتجات')}
            </Button>
          </Box>
        ) : (
          <Stack spacing={2}>
            {safeWishList.map((product) => (
              <Card
                key={product.id}
                sx={{
                  display: 'flex',
                  p: 1.5,
                  borderRadius: 2,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                }}
              >
                <CardMedia
                  component="img"
                  image={product.main_image || product.image || 'https://via.placeholder.com/80'}
                  alt={product.name?.ar || product.name}
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: 1.5,
                    objectFit: 'cover',
                  }}
                />
                <Box sx={{ flex: 1, ml: 1.5, display: 'flex', flexDirection: 'column' }}>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {product.name?.ar || product.name}
                  </Typography>
                  <Typography variant="body2" color="primary" fontWeight={700} sx={{ mt: 0.5 }}>
                    {(parseFloat(product.store_cost_price) > 0
                      ? parseFloat(product.store_cost_price)
                      : parseFloat(product.branch_price) > 0
                      ? parseFloat(product.branch_price)
                      : parseFloat(product.price || 0)
                    ).toLocaleString()}{' '}
                    {t('ر.س')}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 'auto' }}>
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<CartIcon />}
                      onClick={() => handleAddToCart(product)}
                      sx={{
                        borderRadius: 999,
                        fontSize: '0.7rem',
                        py: 0.5,
                        flex: 1,
                      }}
                    >
                      {t('أضف للسلة')}
                    </Button>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeFromWishList(product.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Box>
              </Card>
            ))}
          </Stack>
        )}
      </Box>

      {/* Footer */}
      {safeWishList.length > 0 && (
        <Box
          sx={{
            p: 2,
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Button
            component={RouterLink}
            to="/account/wishlist"
            variant="outlined"
            fullWidth
            onClick={onClose}
            sx={{ borderRadius: 999 }}
          >
            {t('عرض كل المفضلة')}
          </Button>
        </Box>
      )}
    </Drawer>
  );
};

export default WishlistDrawer;
