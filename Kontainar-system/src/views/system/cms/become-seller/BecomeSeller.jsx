import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Breadcrumbs,
  Link,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Snackbar,
  Alert,
  Switch,
  FormControlLabel,
  LinearProgress,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { pagesAPI } from '../../../../api/system/cms';

const BecomeSeller = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pageData, setPageData] = useState(null);
  const [locale, setLocale] = useState('ar');

  // Form data
  const [formData, setFormData] = useState({
    title: { ar: '', en: '' },
    content: { ar: '', en: '' },
    published: true,
    settings: {
      steps: { ar: [], en: [] },
      formTitle: { ar: '', en: '' },
      formDescription: { ar: '', en: '' },
    },
  });

  // Load page data
  useEffect(() => {
    loadPageData();
  }, []);

  const loadPageData = async () => {
    try {
      setLoading(true);
      const response = await pagesAPI.getByType('become-seller');

      if (response?.page) {
        const page = response.page;
        setPageData(page);
        setFormData({
          title: page.title || { ar: '', en: '' },
          content: page.content || { ar: '', en: '' },
          published: page.published !== undefined ? page.published : true,
          settings: page.settings || {
            steps: { ar: [], en: [] },
            formTitle: { ar: '', en: '' },
            formDescription: { ar: '', en: '' },
          },
        });
      }
    } catch {
      setPageData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadPageData();
    setIsRefreshing(false);
    setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const dataToSave = {
        title: formData.title,
        content: formData.content,
        published: formData.published,
        settings: formData.settings,
        meta_title: formData.title,
        meta_description: formData.content,
      };

      if (pageData) {
        await pagesAPI.updateByType('become-seller', dataToSave);
        setSnackbar({
          open: true,
          message: 'تم تحديث صفحة كن بائعاً بنجاح',
          severity: 'success',
        });
      } else {
        await pagesAPI.create({
          slug: 'become-seller',
          type: 'become-seller',
          ...dataToSave,
        });
        setSnackbar({
          open: true,
          message: 'تم إنشاء صفحة كن بائعاً بنجاح',
          severity: 'success',
        });
      }

      await loadPageData();
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حفظ الصفحة',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = () => {
    window.open('/become-seller', '_blank');
  };

  const handleFieldChange = (field, value) => {
    if (field.includes('.')) {
      const parts = field.split('.');
      setFormData((prev) => {
        const newData = { ...prev };
        let current = newData;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!current[parts[i]]) current[parts[i]] = {};
          current = current[parts[i]];
        }
        current[parts[parts.length - 1]] = value;
        return newData;
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleAddStep = () => {
    setFormData((prev) => {
      const currentSteps = prev.settings.steps?.[locale] || [];
      return {
        ...prev,
        settings: {
          ...prev.settings,
          steps: {
            ...prev.settings.steps,
            [locale]: [...currentSteps, ''],
          },
        },
      };
    });
  };

  const handleDeleteStep = (index) => {
    setFormData((prev) => {
      const currentSteps = [...(prev.settings.steps?.[locale] || [])];
      currentSteps.splice(index, 1);
      return {
        ...prev,
        settings: {
          ...prev.settings,
          steps: {
            ...prev.settings.steps,
            [locale]: currentSteps,
          },
        },
      };
    });
  };

  const handleStepChange = (index, value) => {
    setFormData((prev) => {
      const currentSteps = [...(prev.settings.steps?.[locale] || [])];
      currentSteps[index] = value;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          steps: {
            ...prev.settings.steps,
            [locale]: currentSteps,
          },
        },
      };
    });
  };

  if (loading) {
    return (
      <Box
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}
        >
          <Box>
            <Typography variant="h4" gutterBottom sx={{ color: 'primary.main', fontWeight: 700 }}>
              إدارة صفحة كن بائعاً
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              إدارة وتخصيص صفحة الانضمام كبائع
            </Typography>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
              <Link color="inherit" href="/system" sx={{ display: 'flex', alignItems: 'center' }}>
                <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                لوحة التحكم
              </Link>
              <Link color="inherit" href="/system/cms">
                إدارة المحتوى
              </Link>
              <Typography color="text.primary">كن بائعاً</Typography>
            </Breadcrumbs>
          </Box>
          <Stack direction="row" spacing={2}>
            <Button variant="outlined" startIcon={<VisibilityIcon />} onClick={handlePreview}>
              معاينة
            </Button>
            <Button
              variant="outlined"
              startIcon={isRefreshing ? null : <RefreshIcon />}
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              {isRefreshing ? 'جاري التحديث...' : 'تحديث'}
            </Button>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </Button>
          </Stack>
        </Box>
      </Box>

      {saving && <LinearProgress sx={{ mb: 2 }} />}

      {/* Language Selector */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>اللغة</InputLabel>
          <Select value={locale} label="اللغة" onChange={(e) => setLocale(e.target.value)}>
            <MenuItem value="ar">العربية</MenuItem>
            <MenuItem value="en">الإنجليزية</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {/* Content */}
      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                المحتوى الرئيسي
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`عنوان الصفحة (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.title?.[locale] || ''}
                    onChange={(e) => handleFieldChange(`title.${locale}`, e.target.value)}
                    size="small"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`محتوى الصفحة (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.content?.[locale] || ''}
                    onChange={(e) => handleFieldChange(`content.${locale}`, e.target.value)}
                    multiline
                    rows={4}
                    size="small"
                    placeholder="وصف الصفحة..."
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.published}
                        onChange={(e) => handleFieldChange('published', e.target.checked)}
                      />
                    }
                    label="الصفحة منشورة (ستظهر في المتجر)"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Steps */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 2,
                }}
              >
                <Typography variant="h6">خطوات الانضمام</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleAddStep}
                >
                  إضافة خطوة
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {(formData.settings?.steps?.[locale] || []).length > 0 ? (
                <Stack spacing={2}>
                  {(formData.settings.steps[locale] || []).map((step, index) => (
                    <Paper key={index} sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ minWidth: 30, fontWeight: 600 }}>
                          {index + 1}.
                        </Typography>
                        <TextField
                          fullWidth
                          size="small"
                          value={step}
                          onChange={(e) => handleStepChange(index, e.target.value)}
                          placeholder="أدخل الخطوة..."
                        />
                        <Tooltip title="حذف">
                          <IconButton
                            color="error"
                            onClick={() => handleDeleteStep(index)}
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Box sx={{ textAlign: 'center', py: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    لا توجد خطوات. أضف خطوة للبدء
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Form Settings */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                إعدادات النموذج
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`عنوان النموذج (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.settings?.formTitle?.[locale] || ''}
                    onChange={(e) =>
                      handleFieldChange(`settings.formTitle.${locale}`, e.target.value)
                    }
                    size="small"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`وصف النموذج (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.settings?.formDescription?.[locale] || ''}
                    onChange={(e) =>
                      handleFieldChange(`settings.formDescription.${locale}`, e.target.value)
                    }
                    multiline
                    rows={2}
                    size="small"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                معلومات الصفحة
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    نوع الصفحة
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    become-seller
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Slug
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    become-seller
                  </Typography>
                </Box>
                {pageData && (
                  <>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        آخر تحديث
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {new Date(pageData.updated_at).toLocaleDateString('ar-EG')}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        تاريخ الإنشاء
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {new Date(pageData.created_at).toLocaleDateString('ar-EG')}
                      </Typography>
                    </Box>
                  </>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BecomeSeller;
