import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Stack,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Chip,
  useTheme,
  CircularProgress,
  alpha,
  Paper,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  DeleteOutline as DeleteIcon,
  Home as HomeIcon,
  Business as BusinessIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import * as shopApi from '../../../services/shopApi.js';
import { useTranslation } from 'react-i18next';

/**
 * Addresses
 * صفحة إدارة العناوين بتصميم عصري
 */

const Addresses = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [formData, setFormData] = useState({
    label: 'المنزل',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    isDefault: false,
  });

  // Fetch Logic
  const fetchAddresses = useCallback(async () => {
    try {
      setLoading(true);
      const response = await shopApi.getAddresses();
      const data = response.data || response || [];
      const formatted = data.map((addr) => ({
        id: addr.id,
        label: addr.label || addr.type || 'المنزل',
        firstName: addr.first_name || addr.firstName || '',
        lastName: addr.last_name || addr.lastName || '',
        phone: addr.phone || '',
        address: addr.address || addr.street || '',
        city: addr.city || '',
        postalCode: addr.postal_code || addr.postalCode || '',
        isDefault: addr.is_default || addr.isDefault || false,
      }));
      setAddresses(formatted);
      localStorage.setItem('customerAddresses', JSON.stringify(formatted));
    } catch (error) {
      // Mock for Demo
      if (import.meta.env.DEV) {
        setAddresses([
          {
            id: 1,
            label: 'المنزل',
            firstName: 'أحمد',
            lastName: 'محمد',
            city: 'الرياض',
            address: 'حي النخيل، شارع التخصصي',
            phone: '0555555555',
            isDefault: true,
          },
          {
            id: 2,
            label: 'العمل',
            firstName: 'أحمد',
            lastName: 'محمد',
            city: 'الرياض',
            address: 'مكتب رقم 402، برج المملكة',
            phone: '0555555555',
            isDefault: false,
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  const handleOpenDialog = (addr = null) => {
    setEditingAddress(addr);
    setFormData(
      addr || {
        label: 'المنزل',
        firstName: '',
        lastName: '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        isDefault: addresses.length === 0,
      },
    );
    setDialogOpen(true);
  };

  const handleSave = async () => {
    // Mock Save
    let updated;
    if (editingAddress) {
      updated = addresses.map((a) => (a.id === editingAddress.id ? { ...formData, id: a.id } : a));
    } else {
      updated = [...addresses, { ...formData, id: Date.now() }];
    }
    if (formData.isDefault)
      updated = updated.map((a) => ({
        ...a,
        isDefault: a.id === (editingAddress?.id || updated[updated.length - 1].id),
      }));

    setAddresses(updated);
    setDialogOpen(false);
  };

  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ minHeight: '80vh' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
        <Box>
          <Typography variant="h4" fontWeight={900} sx={{ mb: 1 }}>
            {t('دفتر العناوين')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('إدارة عناوين الشحن والتوصيل الخاصة بك')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{ borderRadius: 999, px: 4 }}
        >
          {t('إضافة عنوان جديد')}
        </Button>
      </Stack>

      <Grid container spacing={3}>
        {addresses.map((address) => (
          <Grid size={{ xs: 12, md: 6 }} key={address.id}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 4,
                border: address.isDefault
                  ? `2px solid ${theme.palette.primary.main}`
                  : `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                position: 'relative',
                overflow: 'hidden',
                bgcolor: address.isDefault
                  ? alpha(theme.palette.primary.main, 0.02)
                  : 'background.paper',
                transition: '0.3s',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: theme.shadows[4] },
              }}
            >
              {address.isDefault && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    bgcolor: 'primary.main',
                    color: 'white',
                    px: 2,
                    py: 0.5,
                    borderBottomRightRadius: 16,
                  }}
                >
                  <Typography variant="caption" fontWeight={700}>
                    {t('الافتراضي')}
                  </Typography>
                </Box>
              )}

              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={3}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: '50%',
                      bgcolor: address.label === 'العمل' ? 'secondary.light' : 'primary.light',
                      color: 'white',
                    }}
                  >
                    {address.label === 'العمل' ? (
                      <BusinessIcon fontSize="small" />
                    ) : (
                      <HomeIcon fontSize="small" />
                    )}
                  </Box>
                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      {t(address.label)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {address.city}
                    </Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={1}>
                  <IconButton
                    size="small"
                    onClick={() => handleOpenDialog(address)}
                    sx={{ bgcolor: 'action.hover' }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => {
                      setAddresses(addresses.filter((a) => a.id !== address.id));
                    }}
                    sx={{ bgcolor: 'error.lighter', color: 'error.main' }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>

              <Stack spacing={2}>
                <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 3 }}>
                  <Stack direction="row" spacing={1} mb={1}>
                    <LocationIcon fontSize="small" color="action" />
                    <Typography fontWeight={600} variant="body2">
                      {address.address}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 4 }}>
                    {address.firstName} {address.lastName} • {address.phone}
                  </Typography>
                </Box>

                {!address.isDefault && (
                  <Button
                    size="small"
                    onClick={() => {
                      setAddresses(
                        addresses.map((a) => ({ ...a, isDefault: a.id === address.id })),
                      );
                    }}
                  >
                    {t('تعيين كعنوان افتراضي')}
                  </Button>
                )}
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingAddress ? t('تعديل العنوان') : t('إضافة عنوان جديد')}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <Stack direction="row" spacing={2}>
              {['المنزل', 'العمل'].map((l) => (
                <Chip
                  key={l}
                  label={t(l)}
                  onClick={() => setFormData({ ...formData, label: l })}
                  color={formData.label === l ? 'primary' : 'default'}
                  variant={formData.label === l ? 'filled' : 'outlined'}
                  icon={l === 'العمل' ? <BusinessIcon /> : <HomeIcon />}
                />
              ))}
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                label={t('الاسم الأول')}
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              />
              <TextField
                fullWidth
                label={t('اسم العائلة')}
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              />
            </Stack>
            <TextField
              fullWidth
              label={t('رقم الجوال')}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <TextField
              fullWidth
              multiline
              rows={2}
              label={t('العنوان التفصيلي')}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                label={t('المدينة')}
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
              <TextField
                fullWidth
                label={t('الرمز البريدي')}
                value={formData.postalCode}
                onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDialogOpen(false)}>{t('إلغاء')}</Button>
          <Button variant="contained" onClick={handleSave} sx={{ borderRadius: 999, px: 4 }}>
            {t('حفظ العنوان')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Addresses;
