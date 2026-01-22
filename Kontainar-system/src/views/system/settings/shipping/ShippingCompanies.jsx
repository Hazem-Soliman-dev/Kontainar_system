import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Avatar,
  Chip,
  Switch,
  FormControlLabel,
  useTheme,
  alpha,
  Skeleton,
  Alert,
  Fab,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalShipping as TruckIcon,
  Phone as PhoneIcon,
  AttachMoney as MoneyIcon,
  Close as CloseIcon,
  CloudUpload as UploadIcon,
} from '@mui/icons-material';

import shippingAPI from '../../../../api/system/shipping';

const ShippingCompanies = () => {
  const theme = useTheme();

  // Data State
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [openModal, setOpenModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentCompany, setCurrentCompany] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    phone: '',
    rate: '',
    logo: '',
    status: 'active',
  });
  const [formLoading, setFormLoading] = useState(false);

  // Initial Load
  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await shippingAPI.getAll();
      setCompanies(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Form Handlers
  const handleOpenModal = (company = null) => {
    if (company) {
      setIsEditMode(true);
      setCurrentCompany(company);
      setFormData({
        name: company.name,
        description: company.description,
        phone: company.phone,
        rate: company.rate,
        logo: company.logo,
        status: company.status,
      });
    } else {
      setIsEditMode(false);
      setCurrentCompany(null);
      setFormData({ name: '', description: '', phone: '', rate: '', logo: '', status: 'active' });
    }
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setError('');
  };

  const handleSave = async () => {
    if (!formData.name) return;
    setFormLoading(true);
    try {
      if (isEditMode) {
        await shippingAPI.update(currentCompany.id, formData);
      } else {
        await shippingAPI.create(formData);
      }
      fetchCompanies();
      handleCloseModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف شركة الشحن هذه؟')) {
      try {
        await shippingAPI.delete(id);
        fetchCompanies();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await shippingAPI.toggleStatus(id);
      // Optimistic update
      setCompanies((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status: c.status === 'active' ? 'inactive' : 'active' } : c,
        ),
      );
    } catch (err) {
      console.error(err);
      fetchCompanies(); // Revert on error
    }
  };

  const filteredCompanies = companies.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems="center"
        mb={4}
        spacing={2}
      >
        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <TruckIcon fontSize="large" color="primary" /> شركات الشحن
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            إدارة مزودي خدمات الشحن والتوصيل
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => handleOpenModal()}
          sx={{ borderRadius: 3, px: 3, py: 1.5, fontWeight: 'bold' }}
        >
          إضافة شركة جديدة
        </Button>
      </Stack>

      {/* Search & Grid */}
      <Paper
        elevation={0}
        sx={{ p: 2, mb: 4, borderRadius: 4, bgcolor: alpha(theme.palette.primary.main, 0.04) }}
      >
        <TextField
          fullWidth
          placeholder="بحث عن شركة شحن..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            sx: { borderRadius: 3, bgcolor: theme.palette.background.paper },
          }}
        />
      </Paper>

      {loading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid size={{ xs: 12, md: 4 }} key={i}>
              <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 4 }} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Grid container spacing={3}>
          {filteredCompanies.map((company) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={company.id}>
              <Card
                elevation={3}
                sx={{
                  borderRadius: 4,
                  border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { transform: 'translateY(-4px)', boxShadow: theme.shadows[8] },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                    <Avatar
                      src={company.logo}
                      sx={{
                        width: 60,
                        height: 60,
                        bgcolor: 'transparent',
                        border: `1px solid ${theme.palette.divider}`,
                        p: 0.5,
                      }}
                      imgProps={{ sx: { objectFit: 'contain' } }}
                    >
                      <TruckIcon color="disabled" />
                    </Avatar>
                    <Switch
                      checked={company.status === 'active'}
                      onChange={() => handleToggleStatus(company.id)}
                      color="success"
                    />
                  </Stack>

                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    {company.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mb: 2,
                      minHeight: 40,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {company.description}
                  </Typography>

                  <Stack spacing={1} direction="row" flexWrap="wrap" gap={1}>
                    <Chip
                      icon={<PhoneIcon fontSize="small" />}
                      label={company.phone}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      icon={<MoneyIcon fontSize="small" />}
                      label={`${company.rate} ر.س`}
                      size="small"
                      color="primary"
                      sx={{ fontWeight: 'bold' }}
                    />
                  </Stack>
                </CardContent>
                <Divider sx={{ opacity: 0.5 }} />
                <CardActions sx={{ p: 2, justifyContent: 'flex-end', gap: 1 }}>
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => handleOpenModal(company)}
                    sx={{ borderRadius: 2 }}
                  >
                    تعديل
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => handleDelete(company.id)}
                    sx={{ borderRadius: 2 }}
                  >
                    حذف
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit Modal */}
      <Dialog
        open={openModal}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 4 } }}
      >
        <DialogTitle
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}
        >
          <Typography variant="h5" component="div" fontWeight={700}>
            {isEditMode ? 'تعديل بيانات الشركة' : 'إضافة شركة جديدة'}
          </Typography>
          <IconButton onClick={handleCloseModal}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3} mt={1}>
            {error && <Alert severity="error">{error}</Alert>}

            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                component="label"
                sx={{
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  border: '2px dashed grey',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                }}
              >
                {formData.logo ? (
                  <Avatar src={formData.logo} sx={{ width: '100%', height: '100%' }} />
                ) : (
                  <>
                    <UploadIcon color="action" />
                    <Typography variant="caption" color="text.secondary">
                      الشعار
                    </Typography>
                  </>
                )}
                <input
                  hidden
                  accept="image/*"
                  type="file"
                  onChange={(e) => {
                    // Mock upload for now
                    if (e.target.files[0]) {
                      const reader = new FileReader();
                      reader.onload = (ev) => setFormData({ ...formData, logo: ev.target.result });
                      reader.readAsDataURL(e.target.files[0]);
                    }
                  }}
                />
              </Button>
            </Box>

            <TextField
              label="اسم الشركة"
              fullWidth
              autoFocus
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <TextField
              label="وصف مختصر"
              fullWidth
              multiline
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="رقم الهاتف"
                fullWidth
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
              <TextField
                label="رسوم الشحن الافتراضية"
                fullWidth
                type="number"
                value={formData.rate}
                onChange={(e) => setFormData({ ...formData, rate: e.target.value })}
                InputProps={{
                  endAdornment: <InputAdornment position="end">ر.س</InputAdornment>,
                }}
              />
            </Stack>

            <FormControlLabel
              control={
                <Switch
                  checked={formData.status === 'active'}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.checked ? 'active' : 'inactive' })
                  }
                />
              }
              label="نشط"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleCloseModal} size="large" sx={{ borderRadius: 2, px: 3 }}>
            إلغاء
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={formLoading}
            size="large"
            sx={{ borderRadius: 2, px: 4 }}
          >
            {formLoading ? 'جاري الحفظ...' : 'حفظ'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Add Divider import which was missing
import { Divider } from '@mui/material';

export default ShippingCompanies;
