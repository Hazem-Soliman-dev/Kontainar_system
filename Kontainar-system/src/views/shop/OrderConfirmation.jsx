import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Stack,
  Divider,
  Chip,
  Grid,
  Alert,
  useTheme,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  LocalShipping as ShippingIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  Receipt as ReceiptIcon,
  ShoppingBag as ShoppingBagIcon,
} from '@mui/icons-material';

/**
 * Order Confirmation Page
 * Displays order success message and order details
 */

const OrderConfirmation = () => {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    // Get order from localStorage
    const lastOrder = localStorage.getItem('lastOrder');
    if (lastOrder) {
      const orderData = JSON.parse(lastOrder);
      if (orderData.orderNumber === orderId) {
        setOrder(orderData);
      }
    }
  }, [orderId]);

  if (!order) {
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
          <Card sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}>
            <ReceiptIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
              {t('الطلب غير موجود')}
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
              {t('لم نتمكن من العثور على الطلب رقم')} {orderId}
            </Typography>
            <Button
              component={Link}
              to="/"
              variant="contained"
              size="large"
              sx={{ borderRadius: 999, px: 4 }}
            >
              {t('العودة للرئيسية')}
            </Button>
          </Card>
        </Container>
      </Box>
    );
  }

  const paymentMethodLabels = {
    cod: t('الدفع عند الاستلام'),
    card: t('بطاقة ائتمان/خصم'),
    wallet: t('المحفظة الإلكترونية'),
  };

  const locale = i18n.language === 'ar' ? 'ar-EG' : 'en-US';

  return (
    <Box
      sx={{
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'radial-gradient(circle at top, #020617 0, #020617 45%, #000 100%)'
            : 'radial-gradient(circle at top, #eff6ff 0, #f9fafb 40%, #ffffff 100%)',
        py: 6,
        minHeight: '100vh',
      }}
    >
      <Container maxWidth="md">
        {/* Success Banner */}
        <Card
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 4,
            background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
            color: 'white',
            textAlign: 'center',
          }}
        >
          <CheckCircleIcon sx={{ fontSize: 80, mb: 2, opacity: 0.9 }} />
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
            {t('تم استلام طلبك بنجاح!')}
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, mb: 2 }}>
            {t('شكراً لك على طلبك. سنرسل لك تأكيداً عبر البريد الإلكتروني قريباً.')}
          </Typography>
          <Chip
            label={`${t('رقم الطلب')}: ${order.orderNumber}`}
            sx={{
              bgcolor: 'rgba(255,255,255,0.2)',
              color: 'white',
              fontWeight: 700,
              fontSize: '1rem',
              py: 2.5,
              px: 2,
            }}
          />
        </Card>

        <Grid container spacing={3}>
          {/* Order Details */}
          <Grid size={{ xs: 12, md: 7 }}>
            {/* Items */}
            <Card sx={{ borderRadius: 3, mb: 3, boxShadow: '0 8px 24px rgba(15,23,42,0.1)' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <ShoppingBagIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {t('تفاصيل الطلب')}
                  </Typography>
                </Stack>

                <Stack spacing={2}>
                  {order.items.map((item, index) => (
                    <Stack
                      key={index}
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Stack>
                        <Typography fontWeight={500}>
                          {i18n.language === 'ar'
                            ? item.name?.ar || item.name
                            : item.name?.en || item.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {t('الكمية')}: {item.quantity}
                        </Typography>
                      </Stack>
                      <Typography fontWeight={600}>
                        {(
                          (parseFloat(item.store_cost_price || item.price) || 0) * item.quantity
                        ).toLocaleString(locale)}{' '}
                        {t('ر.س')}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('المجموع الفرعي')}</Typography>
                    <Typography>
                      {order.subtotal.toLocaleString(locale)} {t('ر.س')}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('الضريبة (15%)')}</Typography>
                    <Typography>
                      {order.tax.toLocaleString(locale)} {t('ر.س')}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('الشحن')}</Typography>
                    <Typography color={order.shippingCost === 0 ? 'success.main' : 'inherit'}>
                      {order.shippingCost === 0
                        ? t('مجاني')
                        : `${order.shippingCost.toLocaleString(locale)} ${t('ر.س')}`}
                    </Typography>
                  </Stack>
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {t('الإجمالي')}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    {order.total.toLocaleString(locale)} {t('ر.س')}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 8px 24px rgba(15,23,42,0.1)' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <ShippingIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {t('عنوان الشحن')}
                  </Typography>
                </Stack>

                <Typography variant="body1" fontWeight={600} mb={1}>
                  {order.shipping.firstName} {order.shipping.lastName}
                </Typography>

                <Stack spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <HomeIcon fontSize="small" color="action" />
                    <Typography color="text.secondary">
                      {order.shipping.address}, {order.shipping.city}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <PhoneIcon fontSize="small" color="action" />
                    <Typography color="text.secondary">{order.shipping.phone}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <EmailIcon fontSize="small" color="action" />
                    <Typography color="text.secondary">{order.shipping.email}</Typography>
                  </Stack>
                </Stack>

                <Chip
                  label={
                    order.shippingMethod === 'express'
                      ? t('شحن سريع (1-2 يوم)')
                      : t('شحن عادي (3-5 أيام)')
                  }
                  size="small"
                  sx={{ mt: 2 }}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Order Status & Actions */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 8px 24px rgba(15,23,42,0.1)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                  {t('حالة الطلب')}
                </Typography>

                <Stack spacing={2} mb={3}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('حالة الطلب')}</Typography>
                    <Chip label={t('قيد المعالجة')} color="warning" size="small" />
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('طريقة الدفع')}</Typography>
                    <Typography fontWeight={500}>
                      {paymentMethodLabels[order.paymentMethod]}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('تاريخ الطلب')}</Typography>
                    <Typography fontWeight={500}>
                      {new Date(order.createdAt).toLocaleDateString(locale, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </Typography>
                  </Stack>
                </Stack>

                <Alert severity="info" sx={{ borderRadius: 2, mb: 3 }}>
                  {t('سيتم إرسال رسالة نصية عند شحن طلبك')}
                </Alert>

                <Stack spacing={2}>
                  <Button
                    component={Link}
                    to="/products"
                    variant="contained"
                    fullWidth
                    sx={{ borderRadius: 999, py: 1.5, textTransform: 'none', fontWeight: 600 }}
                  >
                    {t('متابعة التسوق')}
                  </Button>
                  <Button
                    component={Link}
                    to="/"
                    variant="outlined"
                    fullWidth
                    sx={{ borderRadius: 999, py: 1.5, textTransform: 'none' }}
                  >
                    {t('العودة للرئيسية')}
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Need Help */}
            <Card sx={{ borderRadius: 3, mt: 3, boxShadow: '0 8px 24px rgba(15,23,42,0.1)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                  {t('تحتاج مساعدة؟')}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  {t('للاستفسارات حول طلبك، يرجى التواصل معنا')}
                </Typography>
                <Button
                  component={Link}
                  to="/contact"
                  variant="text"
                  size="small"
                  sx={{ textTransform: 'none' }}
                >
                  {t('تواصل معنا')}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default OrderConfirmation;
