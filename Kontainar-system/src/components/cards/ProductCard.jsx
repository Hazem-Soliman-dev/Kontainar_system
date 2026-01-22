import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Chip,
  Stack,
  Box,
} from '@mui/material';
import { ShoppingCart as ShoppingCartIcon } from '@mui/icons-material';

/**
 * ProductCard - بطاقة منتج بسيطة
 */
const ProductCard = ({ product, onAddToCart, onViewDetails }) => {
  if (!product) return null;

  const name = product.name?.ar || product.name?.en || product.name || 'بدون اسم';
  const price = parseFloat(product.price) || 0;
  const imageUrl = product.main_image?.url || product.main_image || '/images/placeholder-product.png';

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardMedia
        component="img"
        image={imageUrl}
        alt={name}
        sx={{ height: 180, objectFit: 'cover' }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
          {name}
        </Typography>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {price.toLocaleString('ar-EG')} ر.س
          </Typography>
          <Button
            size="small"
            variant="contained"
            startIcon={<ShoppingCartIcon />}
            onClick={() => onAddToCart?.(product)}
          >
            إضافة للسلة
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
