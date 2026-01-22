import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Stepper,
  Step,
  StepLabel,
  Stack,
  Divider,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Chip,
  Paper,
  useTheme,
  InputAdornment,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle as CheckCircleIcon,
  CreditCard as CreditCardIcon,
  AccountBalanceWallet as WalletIcon,
  AttachMoney as CashIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  ShoppingBag as ShoppingBagIcon,
  Discount as DiscountIcon, // Added Icon
} from '@mui/icons-material';
import { ProductContext } from '../../context/EcommerceContext';
import { customerAPI } from '../../api/customer/customerAPI';

/**
 * Checkout Page
 * Multi-step checkout flow with shipping, payment, and order review
 */

const saudiCities = [
  'الرياض',
  'جدة',
  'مكة المكرمة',
  'المدينة المنورة',
  'الدمام',
  'الخبر',
  'الظهران',
  'تبوك',
  'أبها',
  'القصيم',
  'حائل',
  'نجران',
  'جازان',
  'الطائف',
  'الأحساء',
  'القطيف',
  'خميس مشيط',
];

// Extracted Components to prevent re-renders losing focus
const ShippingStep = ({
  shippingInfo,
  handleShippingChange,
  shippingMethod,
  setShippingMethod,
  subtotal,
}) => {
  const { t } = useTranslation();
  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          label={`${t('الاسم الأول')} *`}
          fullWidth
          value={shippingInfo.firstName}
          onChange={handleShippingChange('firstName')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          label={`${t('اسم العائلة')} *`}
          fullWidth
          value={shippingInfo.lastName}
          onChange={handleShippingChange('lastName')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          label={t('البريد الإلكتروني')}
          type="email"
          fullWidth
          value={shippingInfo.email}
          onChange={handleShippingChange('email')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          label={`${t('رقم الجوال')} *`}
          fullWidth
          placeholder="5xxxxxxxx"
          value={shippingInfo.phone}
          onChange={handleShippingChange('phone')}
          dir="ltr"
          InputProps={{
            startAdornment: <InputAdornment position="start">+966</InputAdornment>,
          }}
        />
      </Grid>

      {/* City & National Address Row */}
      <Grid size={{ xs: 12, sm: 6 }}>
        <FormControl fullWidth>
          <InputLabel>{t('المدينة')} *</InputLabel>
          <Select
            value={shippingInfo.city}
            label={`${t('المدينة')} *`}
            onChange={handleShippingChange('city')}
          >
            {saudiCities.map((city) => (
              <MenuItem key={city} value={city}>
                {t(city)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <TextField
          label={`${t('العنوان الوطني')} *`}
          fullWidth
          value={shippingInfo.nationalAddress}
          onChange={handleShippingChange('nationalAddress')}
          placeholder="RRRD2929"
          helperText={t('4 حروف و 4 أرقام (مثال: RRRD2929)')}
          inputProps={{ maxLength: 8, style: { textTransform: 'uppercase' } }}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          label={`${t('العنوان')} *`}
          fullWidth
          multiline
          rows={2}
          value={shippingInfo.address}
          onChange={handleShippingChange('address')}
          placeholder={t('الشارع، الحي، رقم المبنى')}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <TextField
          label={t('ملاحظات إضافية')}
          fullWidth
          multiline
          rows={2}
          value={shippingInfo.notes}
          onChange={handleShippingChange('notes')}
          placeholder={t('تعليمات خاصة للتوصيل')}
        />
      </Grid>

      {/* Shipping Method */}
      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
          {t('طريقة الشحن')}
        </Typography>
        <FormControl component="fieldset">
          <RadioGroup value={shippingMethod} onChange={(e) => setShippingMethod(e.target.value)}>
            <Paper sx={{ p: 2, mb: 1, borderRadius: 2 }}>
              <FormControlLabel
                value="standard"
                control={<Radio />}
                label={
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Stack>
                      <Typography fontWeight={600}>{t('شحن عادي')}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        3-5 {t('يوم عمل')}
                      </Typography>
                    </Stack>
                    <Chip
                      label={subtotal > 500 ? t('مجاني') : '25 ' + t('ر.س')}
                      color={subtotal > 500 ? 'success' : 'default'}
                      size="small"
                    />
                  </Stack>
                }
              />
            </Paper>
            <Paper sx={{ p: 2, borderRadius: 2 }}>
              <FormControlLabel
                value="express"
                control={<Radio />}
                label={
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Stack>
                      <Typography fontWeight={600}>{t('شحن سريع')}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        1-2 {t('يوم عمل')}
                      </Typography>
                    </Stack>
                    <Chip label={`45 ${t('ر.س')}`} size="small" />
                  </Stack>
                }
              />
            </Paper>
          </RadioGroup>
        </FormControl>
      </Grid>
    </Grid>
  );
};

// Mock Blacklist Check
const checkCustomerEligibility = async (phone) => {
  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Mock Logic: Block specific phone numbers or patterns
  // For demo: Block numbers ending in '000'
  if (phone && phone.endsWith('000')) {
    return {
      eligible: false,
      reason:
        'نعتذر، خدمة الدفع عند الاستلام غير متاحة لهذا الحساب نظراً لعدم استلام طلب سابق (رقم الطلب 12345 بتاريخ 2024-01-01 من متجر ساس)',
    };
  }
  return { eligible: true };
};

const PAYMENT_METHODS = [
  {
    id: 'card',
    name: 'بطاقة ائتمان/خصم',
    icons: ['visa', 'mastercard', 'mada'],
    desc: 'Visa, Mastercard, Mada',
  },
  {
    id: 'wallet',
    name: 'المحفظة الإلكترونية',
    icons: ['applepay', 'stcpay'],
    desc: 'Apple Pay, STC Pay',
  },
  { id: 'tabby', name: 'خدمة تابي', icons: ['tabby'], desc: 'قسم فاتورتك على 4 دفعات بدون فوائد' },
  {
    id: 'tamara',
    name: 'خدمة تمارا',
    icons: ['tamara'],
    desc: 'قسم فاتورتك على 3 دفعات بدون فوائد',
  },
  { id: 'bank_transfer', name: 'تحويل بنكي', icons: ['bank'], desc: 'إرفاق إيصال التحويل' },
  { id: 'cod', name: 'الدفع عند الاستلام', icons: ['cash'], desc: 'ادفع نقداً عند الاستلام' },
];

const PaymentStep = ({
  paymentMethod,
  setPaymentMethod,
  theme,
  codEligible,
  codIneligibilityReason,
  codFee,
}) => {
  const { t } = useTranslation();
  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
        {t('اختر طريقة الدفع')}
      </Typography>

      {!codEligible && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t(codIneligibilityReason)}
        </Alert>
      )}

      <FormControl component="fieldset" fullWidth>
        <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
          {PAYMENT_METHODS.map((method) => {
            const isCod = method.id === 'cod';
            const disabled = isCod && !codEligible;

            return (
              <Paper
                key={method.id}
                sx={{
                  p: 2,
                  mb: 2,
                  borderRadius: 2,
                  border:
                    paymentMethod === method.id
                      ? `2px solid ${theme.palette.primary.main}`
                      : '1px solid transparent',
                  opacity: disabled ? 0.6 : 1,
                  pointerEvents: disabled ? 'none' : 'auto',
                  position: 'relative',
                }}
              >
                <FormControlLabel
                  value={method.id}
                  control={<Radio disabled={disabled} />}
                  label={
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%' }}>
                      {/* Icons would go here - using text placeholders or generic icons for now */}
                      {method.id === 'cod' ? (
                        <CashIcon color="action" />
                      ) : method.id === 'bank_transfer' ? (
                        <WalletIcon color="action" />
                      ) : (
                        <CreditCardIcon color="action" />
                      )}

                      <Box sx={{ flex: 1 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography fontWeight={600}>{t(method.name)}</Typography>
                          {isCod && codFee > 0 && (
                            <Chip
                              label={`+${codFee} ${t('ر.س')}`}
                              size="small"
                              color="warning"
                              variant="outlined"
                            />
                          )}
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {t(method.desc)}
                        </Typography>
                      </Box>
                    </Stack>
                  }
                  sx={{ width: '100%', m: 0 }}
                />
                {method.id === 'bank_transfer' && paymentMethod === 'bank_transfer' && (
                  <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      {t('معلومات التحويل')}:
                    </Typography>
                    <Typography variant="body2">{t('البنك: الراجحي')}</Typography>
                    <Typography variant="body2">
                      {t('الآيبان')}: SA0000000000000000000000
                    </Typography>
                    <Typography variant="body2">
                      {t('اسم المستفيد')}: {t('شركة كونتينر')}
                    </Typography>
                    <Button variant="outlined" size="small" sx={{ mt: 1 }} component="label">
                      {t('رفع إيصال التحويل')}
                      <input type="file" hidden accept="image/*" />
                    </Button>
                  </Box>
                )}
              </Paper>
            );
          })}
        </RadioGroup>
      </FormControl>

      {paymentMethod === 'card' && (
        <Alert severity="info" sx={{ mt: 3, borderRadius: 2 }}>
          {t('سيتم توجيهك إلى صفحة الدفع الآمنة بعد تأكيد الطلب')}
        </Alert>
      )}
    </Box>
  );
};

const ReviewStep = ({
  safeCartItems,
  shippingInfo,
  shippingMethod,
  paymentMethod,
  codFee,
  total,
  couponCode,
  setCouponCode,
  appliedCoupon,
  handleApplyCoupon,
  couponLoading,
  couponError,
}) => {
  const { t } = useTranslation();
  const paymentLabel = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.name || paymentMethod;

  return (
    <Stack spacing={3}>
      {/* Order Items */}
      <Card sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            {t('المنتجات')} ({safeCartItems.length})
          </Typography>
          <Stack spacing={2}>
            {safeCartItems.map((item) => (
              <Stack
                key={item.id}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Typography>
                    {item.name?.ar || item.name?.en || item.name} × {item.quantity}
                  </Typography>
                </Stack>
                <Typography fontWeight={600}>
                  {(
                    (parseFloat(item.store_cost_price || item.price) || 0) * item.quantity
                  ).toLocaleString('ar-EG')}{' '}
                  {t('ر.س')}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Coupon Section */}
      <Card sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            {t('كود الخصم')}
          </Typography>

          {appliedCoupon ? (
            <Alert
              icon={<DiscountIcon fontSize="inherit" />}
              severity="success"
              action={
                <Button color="inherit" size="small" onClick={() => handleApplyCoupon(null)}>
                  {t('إزالة')}
                </Button>
              }
            >
              {t('تم تطبيق الكوبون')}: {appliedCoupon.code} (خصم {appliedCoupon.discount_amount}{' '}
              {t('ر.س')})
            </Alert>
          ) : (
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                size="small"
                placeholder={t('أدخل كود الخصم')}
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                disabled={couponLoading}
              />
              <Button
                variant="outlined"
                onClick={() => handleApplyCoupon(couponCode)}
                disabled={!couponCode || couponLoading}
              >
                {couponLoading ? t('جاري التفعيل...') : t('تفعيل')}
              </Button>
            </Stack>
          )}
          {couponError && (
            <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
              {couponError}
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Shipping Info */}
      <Card sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            {t('معلومات الشحن')}
          </Typography>
          <Typography>
            {shippingInfo.firstName} {shippingInfo.lastName}
          </Typography>
          <Typography color="text.secondary">{shippingInfo.phone}</Typography>
          <Typography color="text.secondary">{shippingInfo.email}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {shippingInfo.nationalAddress}, {t(shippingInfo.city)}
          </Typography>
          <Typography color="text.secondary">{shippingInfo.address}</Typography>
          <Chip
            label={
              shippingMethod === 'express'
                ? `${t('شحن سريع')} (1-2 ${t('يوم عمل')})`
                : `${t('شحن عادي')} (3-5 ${t('يوم عمل')})`
            }
            size="small"
            sx={{ mt: 1 }}
          />
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            {t('طريقة الدفع')}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography fontWeight={600}>{t(paymentLabel)}</Typography>
            {paymentMethod === 'cod' && codFee > 0 && (
              <Typography variant="body2" color="error">
                (+{t('رسوم')} {codFee} {t('ر.س')})
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

const Checkout = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const { cartItems, setCartItems } = useContext(ProductContext);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [t('معلومات الشحن'), t('طريقة الدفع'), t('مراجعة الطلب')];
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [shippingInfo, setShippingInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: 'الرياض', // Default Logic
    nationalAddress: '',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [codEligible, setCodEligible] = useState(true);
  const [codIneligibilityReason, setCodIneligibilityReason] = useState('');
  const [codFee, setCodFee] = useState(0);

  // Safe handling for cartItems
  const safeCartItems = cartItems || [];

  // Logic: Calculate COD Fees based on City
  const calculateCodFee = (city) => {
    // Free inside Riyadh, 15 SAR outside
    if (city === 'الرياض') return 0;
    return 15;
  };

  // Update fees when city changes
  const handleShippingChange = (field) => (event) => {
    const value = event.target.value;
    setShippingInfo((prev) => {
      const newData = { ...prev, [field]: value };
      if (field === 'city') {
        setCodFee(calculateCodFee(value));
      }
      return newData;
    });

    // Check eligibility when phone changes
    if (field === 'phone') {
      // Debounce or just check on next step?
      // Checking on Next Step is better for UX to avoid async flicker
    }
  };

  // Calculate totals
  const subtotal = safeCartItems.reduce((sum, item) => {
    const price = parseFloat(item.store_cost_price || item.price) || 0;
    return sum + price * item.quantity;
  }, 0);

  const taxRate = 0.15;
  const tax = subtotal * taxRate;
  const shippingCost = shippingMethod === 'express' ? 45 : subtotal > 500 ? 0 : 25;

  // Total includes COD fee if selected
  const currentCodFee = paymentMethod === 'cod' ? codFee : 0;
  const total = subtotal + tax + shippingCost + currentCodFee;

  // Validation Logic (Simulated Blacklist check on Step 1 -> 2)
  const validateAndCheckEligibility = async () => {
    if (!validateShipping()) return false;

    setLoading(true);
    try {
      const { eligible, reason } = await checkCustomerEligibility(shippingInfo.phone);
      setCodEligible(eligible);
      setCodIneligibilityReason(reason || '');

      if (!eligible && paymentMethod === 'cod') {
        setPaymentMethod('card'); // Switch to card if COD blocked
      }
      return true;
    } catch (e) {
      console.error(e);
      return true; // Proceed if check fails? Safe default
    } finally {
      setLoading(false);
    }
  };

  const validateShipping = () => {
    const required = ['firstName', 'lastName', 'phone', 'address', 'city', 'nationalAddress'];
    for (const field of required) {
      if (!shippingInfo[field]?.trim()) {
        setError(t('يرجى ملء جميع الحقول المطلوبة'));
        return false;
      }
    }
    // Validate email ONLY if provided
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (shippingInfo.email && !emailRegex.test(shippingInfo.email)) {
      setError(t('يرجى إدخال بريد إلكتروني صحيح'));
      return false;
    }

    // Validate National Address (4 letters + 4 numbers)
    const nationalAddressRegex = /^[A-Za-z]{4}\s?\d{4}$/;
    if (!nationalAddressRegex.test(shippingInfo.nationalAddress)) {
      setError(t('يرجى إدخال عنوان وطني صحيح (4 حروف و 4 أرقام مثل: RRRD2929)'));
      return false;
    }

    setError('');
    return true;
  };

  const handleNext = async () => {
    if (activeStep === 0) {
      const isValid = await validateAndCheckEligibility();
      if (!isValid) return;
    }
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  // Coupon State
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = async (code) => {
    if (!code) {
      setAppliedCoupon(null);
      setCouponCode('');
      setCouponError('');
      return;
    }

    setCouponLoading(true);
    setCouponError('');

    try {
      // TODO: Call Backend API to validate coupon
      // For now, we are just mocking it or we can implement a temp check
      // const response = await customerAPI.checkCoupon(code);
      // setAppliedCoupon(response);
      console.log('Checking coupon:', code);
      // Temporary:
      await new Promise((r) => setTimeout(r, 800));
      if (code === 'TEST10') {
        setAppliedCoupon({ code: 'TEST10', discount_amount: 10, type: 'fixed' });
      } else {
        setCouponError(t('كود الخصم غير صالح'));
      }
    } catch (err) {
      setCouponError(t('حدث خطأ أثناء تفعيل الكوبون'));
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');

    try {
      // Prepare payload for API
      const orderData = {
        shipping_address: {
          name: `${shippingInfo.firstName} ${shippingInfo.lastName}`,
          phone: shippingInfo.phone,
          address: shippingInfo.address,
          city: shippingInfo.city,
          postal_code: shippingInfo.nationalAddress, // Using national address as postal/zip
        },
        billing_address: null, // Same as shipping for now
        payment_method: paymentMethod,
        shipping_method: shippingMethod,
        notes: shippingInfo.notes,
        coupon_code: appliedCoupon ? appliedCoupon.code : null,
      };

      // Call Real API
      const response = await customerAPI.checkout(orderData);

      // Handle Redirect if present (e.g., Stripe/Payment Gateway)
      if (response.redirect_url) {
        window.location.href = response.redirect_url;
        return;
      }

      // Store order details mainly for confirmation page, though API is source of truth now
      const orderNumber = response.order?.order_number || 'UNKNOWN';

      // Clear cart
      setCartItems([]);
      localStorage.removeItem('cartItems'); // Clear local storage fallback if any

      // Redirect to confirmation
      navigate(`/order-confirmation/${orderNumber}`);
    } catch (err) {
      console.error(err);
      const msg = err.message || t('حدث خطأ أثناء إنشاء الطلب. يرجى المحاولة مرة أخرى.');
      setError(msg);
      // Scroll to top to see error
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  // Redirect to cart if empty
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
          <Card sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}>
            <ShoppingBagIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
              {t('سلة التسوق فارغة')}
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
              {t('أضف منتجات إلى سلة التسوق للمتابعة إلى الدفع')}
            </Typography>
            <Button
              component={Link}
              to="/products"
              variant="contained"
              size="large"
              sx={{ borderRadius: 999, px: 4 }}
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
      <Container maxWidth="lg">
        {/* Header */}
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 4, textAlign: 'center' }}>
          {t('إتمام الطلب')}
        </Typography>

        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel
                StepIconProps={{
                  sx: {
                    '&.Mui-completed': { color: 'success.main' },
                    '&.Mui-active': { color: 'primary.main' },
                  },
                }}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={4}>
          {/* Form Section */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ p: 3, borderRadius: 3, boxShadow: '0 16px 40px rgba(15,23,42,0.12)' }}>
              {activeStep === 0 && (
                <ShippingStep
                  shippingInfo={shippingInfo}
                  handleShippingChange={handleShippingChange}
                  shippingMethod={shippingMethod}
                  setShippingMethod={setShippingMethod}
                  subtotal={subtotal}
                />
              )}
              {activeStep === 1 && (
                <PaymentStep
                  paymentMethod={paymentMethod}
                  setPaymentMethod={setPaymentMethod}
                  theme={theme}
                  codEligible={codEligible}
                  codIneligibilityReason={codIneligibilityReason}
                  codFee={codFee}
                />
              )}
              {activeStep === 2 && (
                <ReviewStep
                  safeCartItems={safeCartItems}
                  shippingInfo={shippingInfo}
                  shippingMethod={shippingMethod}
                  paymentMethod={paymentMethod}
                  codFee={codFee}
                  total={total}
                  couponCode={couponCode}
                  setCouponCode={setCouponCode}
                  appliedCoupon={appliedCoupon}
                  handleApplyCoupon={handleApplyCoupon}
                  couponLoading={couponLoading}
                  couponError={couponError}
                />
              )}

              {/* Navigation Buttons */}
              <Stack direction="row" justifyContent="space-between" mt={4}>
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  startIcon={<ArrowForwardIcon />}
                  sx={{ borderRadius: 999 }}
                >
                  {t('السابق')}
                </Button>
                {activeStep < steps.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    endIcon={<ArrowBackIcon />}
                    sx={{ borderRadius: 999 }}
                  >
                    {t('التالي')}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    startIcon={<CheckCircleIcon />}
                    sx={{
                      borderRadius: 999,
                      px: 4,
                      boxShadow: '0 8px 20px rgba(59,130,246,0.3)',
                    }}
                  >
                    {loading ? t('جاري إنشاء الطلب...') : t('تأكيد الطلب')}
                  </Button>
                )}
              </Stack>
            </Card>
          </Grid>

          {/* Order Summary */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card
              sx={{
                p: 3,
                borderRadius: 3,
                boxShadow: '0 16px 40px rgba(15,23,42,0.12)',
                position: 'sticky',
                top: 100,
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                {t('ملخص الطلب')}
              </Typography>

              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">
                    {t('المنتجات')} ({safeCartItems.reduce((sum, item) => sum + item.quantity, 0)})
                  </Typography>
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
                {paymentMethod === 'cod' && codFee > 0 && (
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">{t('رسوم الدفع عند الاستلام')}</Typography>
                    <Typography fontWeight={500}>
                      {codFee.toLocaleString('ar-EG')} {t('ر.س')}
                    </Typography>
                  </Stack>
                )}
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Stack direction="row" justifyContent="space-between">
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {t('الإجمالي')}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                  {total.toLocaleString('ar-EG')} {t('ر.س')}
                </Typography>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Checkout;
