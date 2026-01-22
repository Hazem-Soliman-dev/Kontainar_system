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

const Blogs = () => {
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
      posts: [],
    },
  });

  // Load page data
  useEffect(() => {
    loadPageData();
  }, []);

  const loadPageData = async () => {
    try {
      setLoading(true);
      const response = await pagesAPI.getByType('blog');

      if (response?.page) {
        const page = response.page;
        setPageData(page);
        setFormData({
          title: page.title || { ar: '', en: '' },
          content: page.content || { ar: '', en: '' },
          published: page.published !== undefined ? page.published : true,
          settings: page.settings || {
            posts: [],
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
        await pagesAPI.updateByType('blog', dataToSave);
        setSnackbar({
          open: true,
          message: 'تم تحديث صفحة المدونة بنجاح',
          severity: 'success',
        });
      } else {
        await pagesAPI.create({
          slug: 'blog',
          type: 'blog',
          ...dataToSave,
        });
        setSnackbar({
          open: true,
          message: 'تم إنشاء صفحة المدونة بنجاح',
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
    window.open('/blog', '_blank');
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

  const handleAddPost = () => {
    const newPost = {
      id: Date.now(),
      title: { ar: '', en: '' },
      category: { ar: '', en: '' },
      date: '',
      readTime: { ar: '', en: '' },
      image: '',
    };
    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        posts: [...(prev.settings.posts || []), newPost],
      },
    }));
  };

  const handleDeletePost = (index) => {
    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        posts: (prev.settings.posts || []).filter((_, i) => i !== index),
      },
    }));
  };

  const handlePostChange = (index, field, value) => {
    setFormData((prev) => {
      const posts = [...(prev.settings.posts || [])];
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        if (parent === 'readTime' || parent === 'category' || parent === 'title') {
          posts[index] = {
            ...posts[index],
            [parent]: {
              ...posts[index][parent],
              [child]: value,
            },
          };
        } else {
          posts[index] = { ...posts[index], [field]: value };
        }
      } else {
        posts[index] = { ...posts[index], [field]: value };
      }
      return {
        ...prev,
        settings: {
          ...prev.settings,
          posts,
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
              إدارة صفحة المدونة
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              إدارة وتخصيص مقالات المدونة
            </Typography>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
              <Link color="inherit" href="/system" sx={{ display: 'flex', alignItems: 'center' }}>
                <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                لوحة التحكم
              </Link>
              <Link color="inherit" href="/system/cms">
                إدارة المحتوى
              </Link>
              <Typography color="text.primary">المدونة</Typography>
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
                    rows={3}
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

          {/* Posts */}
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
                <Typography variant="h6">مقالات المدونة</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleAddPost}
                >
                  إضافة مقال
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {(formData.settings?.posts || []).length > 0 ? (
                <Stack spacing={2}>
                  {(formData.settings.posts || []).map((post, index) => (
                    <Paper
                      key={post.id || index}
                      sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}
                    >
                      <Stack spacing={2}>
                        <TextField
                          fullWidth
                          label={`عنوان المقال (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                          value={post.title?.[locale] || ''}
                          onChange={(e) =>
                            handlePostChange(index, `title.${locale}`, e.target.value)
                          }
                          size="small"
                        />
                        <Grid container spacing={2}>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              fullWidth
                              label={`الفئة (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                              value={post.category?.[locale] || ''}
                              onChange={(e) =>
                                handlePostChange(index, `category.${locale}`, e.target.value)
                              }
                              size="small"
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              fullWidth
                              label="التاريخ"
                              value={post.date || ''}
                              onChange={(e) => handlePostChange(index, 'date', e.target.value)}
                              size="small"
                              placeholder="November 10, 2025"
                            />
                          </Grid>
                        </Grid>
                        <Grid container spacing={2}>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              fullWidth
                              label={`وقت القراءة (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                              value={post.readTime?.[locale] || ''}
                              onChange={(e) =>
                                handlePostChange(index, `readTime.${locale}`, e.target.value)
                              }
                              size="small"
                              placeholder="6 min read"
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              fullWidth
                              label="رابط الصورة"
                              value={post.image || ''}
                              onChange={(e) => handlePostChange(index, 'image', e.target.value)}
                              size="small"
                              placeholder="https://..."
                            />
                          </Grid>
                        </Grid>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <Tooltip title="حذف">
                            <IconButton
                              color="error"
                              onClick={() => handleDeletePost(index)}
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    لا توجد مقالات. أضف مقالاً للبدء
                  </Typography>
                </Box>
              )}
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
                    blog
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Slug
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    blog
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

export default Blogs;
