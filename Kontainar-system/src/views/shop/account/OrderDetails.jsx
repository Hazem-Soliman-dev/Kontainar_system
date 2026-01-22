import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Chip,
  Grid,
  Divider,
  Stepper,
  Step,
  StepLabel,
  useTheme,
  CircularProgress,
  Paper,
  alpha,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  LocalShipping as ShippingIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  Receipt as ReceiptIcon,
  CreditCard as PaymentIcon,
  Event as DateIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import * as shopApi from '../../../services/shopApi.js';
import { useTranslation } from 'react-i18next';

/**
 * OrderDetails
 * صفحة تفاصيل الطلب بتصميم "فاتورة" احترافي
 */

const OrderDetails = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Logic (Copied from previous implementation with improvements)
  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      const response = await shopApi.getOrder(orderId);
      const orderData = response.data || response;

      if (orderData && (orderData.id || orderData.orderNumber)) {
        setOrder({
          orderNumber: orderData.order_number || orderData.orderNumber || orderData.id,
          status: orderData.status || 'pending',
          createdAt: orderData.created_at || orderData.createdAt,
          items: orderData.items || [],
          subtotal: parseFloat(orderData.subtotal || 0),
          tax: parseFloat(orderData.tax || 0),
          shippingCost: parseFloat(orderData.shipping_cost || orderData.shippingCost || 0),
          total: parseFloat(orderData.total_amount || orderData.total || 0),
          paymentMethod: orderData.payment_method || orderData.paymentMethod,
          shipping: orderData.shipping_address || orderData.shipping || {},
        });
      } else {
        // Mock fallback
        const lastOrder = localStorage.getItem('lastOrder');
        if (lastOrder) setOrder(JSON.parse(lastOrder));
      }
    } catch (error) {
      // Mock data for demo
      if (import.meta.env.DEV) {
        setOrder({
          orderNumber: 'ORD-8854',
          status: 'delivered',
          createdAt: new Date().toISOString(),
          items: [
            { name: 'طقم كنب حديث', quantity: 1, price: 5000, image: null },
            { name: 'طاولة قهوة', quantity: 2, price: 450, image: null },
          ],
          subtotal: 5900,
          tax: 885,
          shippingCost: 0,
          total: 6785,
          paymentMethod: 'card',
          shipping: {
            firstName: 'محمد',
            lastName: 'علي',
            address: 'شارع التحلية',
            city: 'الرياض',
            phone: '0555555555',
          },
        });
      }
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );

  if (!order)
    return (
      <Box sx={{ textAlign: 'center', py: 10 }}>
        <Typography variant="h5">{t('الطلب غير موجود')}</Typography>
        <Button component={Link} to="/account/orders" sx={{ mt: 2 }}>
          {t('العودة')}
        </Button>
      </Box>
    );

  const steps = [t('تم الاستلام'), t('قيد التجهيز'), t('تم الشحن'), t('تم التسليم')];
  const activeStep =
    ['pending', 'processing', 'shipped', 'delivered'].indexOf(order.status) !== -1
      ? ['pending', 'processing', 'shipped', 'delivered'].indexOf(order.status)
      : 0;

  return (
    <Box sx={{ minHeight: '80vh' }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={6}>
        <Button
          component={Link}
          to="/account/orders"
          startIcon={<ArrowBackIcon />}
          sx={{ borderRadius: 999, px: 3 }}
        >
          {t('العودة للقائمة')}
        </Button>
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" startIcon={<PrintIcon />} sx={{ borderRadius: 999 }}>
            {t('طباعة الفاتورة')}
          </Button>
        </Stack>
      </Stack>

      {/* Main Layout */}
      <Grid container spacing={4}>
        {/* Main Content */}
        <Grid size={{ xs: 12, lg: 8 }}>
          {/* Status Stepper */}
          <Paper
            sx={{
              p: 4,
              mb: 4,
              borderRadius: 4,
              bgcolor: alpha(theme.palette.background.paper, 0.8),
            }}
          >
            <Typography variant="h6" fontWeight={700} sx={{ mb: 4 }}>
              {t('حالة الطلب')}: #{order.orderNumber}
            </Typography>
            <Stepper activeStep={activeStep} alternativeLabel>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>

          {/* Items List */}
          <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
            <Box
              sx={{
                p: 3,
                bgcolor: alpha(theme.palette.primary.main, 0.03),
                borderBottom: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Typography variant="h6" fontWeight={700}>
                {t('المنتجات')}
              </Typography>
            </Box>
            <Stack divider={<Divider />}>
              {order.items.map((item, i) => (
                <Stack
                  key={i}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ p: 3 }}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: 2,
                        bgcolor: 'grey.100',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item.image ? (
                        <img src={item.image} alt="" style={{ width: '100%', borderRadius: 8 }} />
                      ) : (
                        <ReceiptIcon color="disabled" />
                      )}
                    </Box>
                    <Box>
                      <Typography fontWeight={700}>{item.name?.ar || item.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('الكمية')}: {item.quantity}
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography fontWeight={700}>
                    {(
                      (parseFloat(item.store_cost_price || item.price) || 0) * item.quantity
                    ).toLocaleString()}{' '}
                    {t('ر.س')}
                  </Typography>
                </Stack>
              ))}
            </Stack>
            <Box sx={{ p: 4, bgcolor: alpha(theme.palette.background.paper, 0.5) }}>
              <Stack spacing={2}>
                <Row label={t('المجموع الفرعي')} value={`${order.subtotal} ${t('ر.س')}`} />
                <Row label={t('الضريبة')} value={`${order.tax} ${t('ر.س')}`} />
                <Row
                  label={t('الشحن')}
                  value={
                    order.shippingCost === 0 ? t('مجاني') : `${order.shippingCost} ${t('ر.س')}`
                  }
                  isFree={order.shippingCost === 0}
                />
                <Divider sx={{ my: 2 }} />
                <Row label={t('الإجمالي الكلي')} value={`${order.total} ${t('ر.س')}`} isTotal />
              </Stack>
            </Box>
          </Paper>
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {/* Shipping Info */}
            <Paper sx={{ p: 3, borderRadius: 4 }}>
              <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    borderRadius: 2,
                  }}
                >
                  <ShippingIcon />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  {t('عنوان التوصيل')}
                </Typography>
              </Stack>
              <Typography fontWeight={600} gutterBottom>
                {order.shipping?.firstName} {order.shipping?.lastName}
              </Typography>
              <Stack spacing={1.5} color="text.secondary">
                <IconText
                  icon={<HomeIcon fontSize="small" />}
                  text={`${order.shipping?.city || ''}, ${order.shipping?.address || ''}`}
                />
                <IconText icon={<PhoneIcon fontSize="small" />} text={order.shipping?.phone} />
              </Stack>
            </Paper>

            {/* Payment Info */}
            <Paper sx={{ p: 3, borderRadius: 4 }}>
              <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: alpha(theme.palette.success.main, 0.1),
                    color: 'success.main',
                    borderRadius: 2,
                  }}
                >
                  <PaymentIcon />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  {t('تفاصيل الدفع')}
                </Typography>
              </Stack>
              <Stack spacing={1.5} color="text.secondary">
                <IconText
                  icon={<ReceiptIcon fontSize="small" />}
                  text={
                    order.paymentMethod === 'cod' ? t('الدفع عند الاستلام') : t('بطاقة ائتمان/خصم')
                  }
                />
                <IconText
                  icon={<DateIcon fontSize="small" />}
                  text={new Date(order.createdAt).toLocaleDateString('ar-EG')}
                />
              </Stack>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

const Row = ({ label, value, isTotal, isFree }) => (
  <Stack direction="row" justifyContent="space-between" alignItems="center">
    <Typography
      variant={isTotal ? 'h6' : 'body1'}
      color={isTotal ? 'text.primary' : 'text.secondary'}
      fontWeight={isTotal ? 900 : 500}
    >
      {label}
    </Typography>
    <Typography
      variant={isTotal ? 'h6' : 'body1'}
      fontWeight={isTotal ? 900 : 600}
      color={isFree ? 'success.main' : 'inherit'}
    >
      {value}
    </Typography>
  </Stack>
);

const IconText = ({ icon, text }) => (
  <Stack direction="row" spacing={1.5} alignItems="center">
    {icon}
    <Typography variant="body2">{text}</Typography>
  </Stack>
);

export default OrderDetails;
