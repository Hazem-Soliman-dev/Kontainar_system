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
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Skeleton,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Switch,
  FormControlLabel,
  Stack,
  Avatar,
  LinearProgress,
  Checkbox,
  Toolbar,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Rating,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  VisibilityOutlined,
  Search as SearchIcon,
  Star as StarIcon,
  Block as BlockIcon,
} from '@mui/icons-material';
import reviewsAPI from '../../../../api/system/reviews';

const ReviewsModeration = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewDrawer, setViewDrawer] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);

  const [reviewsData, setReviewsData] = useState([]);
  const [totalReviews, setTotalReviews] = useState(0);

  // Fetch reviews
  const fetchReviews = async () => {
    try {
      setLoading(true);
      const params = {
        page: page + 1, // API is usually 1-indexed
        per_page: rowsPerPage,
        search: searchTerm,
        status: statusFilter,
        rating: ratingFilter,
        sort_by: sortBy,
        sort_order: sortOrder,
      };

      const response = await reviewsAPI.getAll(params);

      if (response && response.data) {
        setReviewsData(response.data.data);
        setTotalReviews(response.data.total);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      notify(error.message || 'حدث خطأ أثناء جلب المراجعات', 'error');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page, rowsPerPage, searchTerm, statusFilter, ratingFilter, sortBy, sortOrder]);

  // Stats state
  const [stats, setStats] = useState({
    pending: 0,
    approved_today: 0,
    rejected_today: 0,
    average_rating: 0,
  });

  const fetchStats = async () => {
    try {
      const response = await reviewsAPI.getStats();
      if (response && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [isRefreshing]);

  // Derived stats for UI
  const reviewStats = [
    {
      title: 'في الانتظار',
      value: stats.pending,
      change: '-',
      color: 'warning',
      icon: ScheduleIcon,
    },
    {
      title: 'موافق عليه اليوم',
      value: stats.approved_today,
      change: '-',
      color: 'success',
      icon: CheckCircleIcon,
    },
    {
      title: 'مرفوض اليوم',
      value: stats.rejected_today,
      change: '-',
      color: 'error',
      icon: WarningIcon,
    },
    {
      title: 'متوسط التقييم',
      value: stats.average_rating,
      change: '-',
      color: 'info',
      icon: StarIcon,
    },
  ];

  const notify = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedItems(reviewsData.map((item) => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleBulkAction = async (action) => {
    if (selectedItems.length === 0) return;

    try {
      if (action === 'delete') {
        // Loop for now as strict bulk delete isn't implemented in API yet
        await Promise.all(selectedItems.map((id) => reviewsAPI.delete(id)));
        notify(`تم حذف ${selectedItems.length} مراجعات بنجاح`);
      } else if (action === 'approve') {
        await Promise.all(selectedItems.map((id) => reviewsAPI.updateStatus(id, 'approved')));
        notify(`تمت الموافقة على ${selectedItems.length} مراجعات بنجاح`);
      } else if (action === 'reject') {
        await Promise.all(selectedItems.map((id) => reviewsAPI.updateStatus(id, 'rejected')));
        notify(`تم رفض ${selectedItems.length} مراجعات بنجاح`);
      }

      setSelectedItems([]);
      fetchReviews();
    } catch (error) {
      notify('حدث خطأ أثناء تنفيذ الإجراء الجماعي', 'error');
    }
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const handleView = (review) => {
    setSelectedReview(review);
    setViewDrawer(true);
  };

  const handleEdit = (review) => {
    setSelectedReview(review);
    setOpenDialog(true);
  };

  const handleDelete = (review) => {
    setSelectedReview(review);
    setOpenDeleteDialog(true);
  };

  const handleStatusUpdate = async (review, newStatus) => {
    try {
      await reviewsAPI.updateStatus(review.id, newStatus);
      notify(
        newStatus === 'approved' ? 'تمت الموافقة على المراجعة بنجاح' : 'تم رفض المراجعة بنجاح',
      );
      fetchReviews();
    } catch (error) {
      notify('حدث خطأ أثناء تحديث حالة المراجعة', 'error');
    }
  };

  const handleSave = async () => {
    try {
      if (selectedReview) {
        await reviewsAPI.update(selectedReview.id, {
          rating: Number(selectedReview.rating), // Ensure integer
          comment: selectedReview.comment,
          status: selectedReview.status,
        });
        notify('تم تحديث المراجعة بنجاح');
        setOpenDialog(false);
        fetchReviews();
      }
    } catch (error) {
      notify('حدث خطأ أثناء تحديث المراجعة', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await reviewsAPI.delete(selectedReview.id);
      notify('تم حذف المراجعة بنجاح');
      setOpenDeleteDialog(false);
      fetchReviews();
    } catch (error) {
      notify('حدث خطأ أثناء حذف المراجعة', 'error');
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchReviews();
  };

  // No need for client-side filtering and sorting anymore
  const sortedData = reviewsData;
  const [formData, setFormData] = useState({
    title: 'إدارة المراجعات',
    content: '',
    isActive: true,
    moderationLevel: 'auto',
    reviewThreshold: 3,
    contactInfo: '',
    lastUpdated: new Date().toISOString().split('T')[0],
  });

  const [sections, setSections] = useState([
    {
      id: 1,
      title: 'قواعد المراجعة',
      content: 'تضبيط قواعد المراجعة وعملية الموافقة.',
      isExpanded: true,
    },
    {
      id: 2,
      title: 'مرشحات المراجعات',
      content: 'تعيين مرشحات لمراجعة المراجعات تلقائياً.',
      isExpanded: false,
    },
    {
      id: 3,
      title: 'موافقة المراجعات',
      content: 'إدارة عملية موافقة المراجعات والإشعارات.',
      isExpanded: false,
    },
    {
      id: 4,
      title: 'تحليل المراجعات',
      content: 'عرض تحليلات مراجعة المراجعات والأداء.',
      isExpanded: false,
    },
  ]);

  const handleAddSection = () => {
    const newSection = {
      id: sections.length + 1,
      title: 'قسم جديد',
      content: '',
      isExpanded: false,
    };
    setSections([...sections, newSection]);
  };

  const handleDeleteSection = (id) => {
    setSections(sections.filter((section) => section.id !== id));
  };

  const handleSectionChange = (id, field, value) => {
    setSections(
      sections.map((section) => (section.id === id ? { ...section, [field]: value } : section)),
    );
  };

  const handleToggleExpanded = (id) => {
    setSections(
      sections.map((section) =>
        section.id === id ? { ...section, isExpanded: !section.isExpanded } : section,
      ),
    );
  };

  return (
    <Box
      sx={{ p: 3 }}
      role="main"
      aria-label="إدارة مراجعات العملاء"
      aria-hidden="false"
      tabIndex={0}
    >
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
          إدارة مراجعات العملاء
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          مراجعة وإدارة تقييمات العملاء للحفاظ على الجودة والثقة
        </Typography>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="مسار التنقل">
          <Link color="inherit" href="/main-store" aria-label="الذهاب إلى المتجر الرئيسي">
            <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            المتجر الرئيسي
          </Link>
          <Link color="inherit" href="/main-store/catalog" aria-label="الذهاب إلى الكتالوج">
            الكتالوج
          </Link>
          <Typography color="text.primary">إدارة المراجعات</Typography>
        </Breadcrumbs>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="تحديث البيانات"
              aria-hidden="false"
              tabIndex={0}
            >
              تحديث
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenDialog(true)}
              aria-label="إضافة مراجعة جديدة"
              aria-hidden="false"
              tabIndex={0}
            >
              إضافة مراجعة
            </Button>
          </Stack>
        </Box>
      </Box>

      {/* Enhanced Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {reviewStats.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <Card
              sx={{
                p: 3,
                textAlign: 'center',
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(
                  theme.palette[stat.color].main,
                  0.08,
                )} 0%, ${alpha(theme.palette[stat.color].main, 0.04)} 100%)`,
                border: `1px solid ${alpha(theme.palette[stat.color].main, 0.2)}`,
                transition: 'all .3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 8,
                },
              }}
            >
              <CardContent>
                <Avatar
                  sx={{
                    bgcolor: alpha(theme.palette[stat.color].main, 0.1),
                    color: theme.palette[stat.color].main,
                    width: 56,
                    height: 56,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <stat.icon />
                </Avatar>
                <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {stat.title}
                </Typography>
                <Chip label={stat.change} size="small" color={stat.color} variant="outlined" />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters & Search */}
      <Paper sx={{ p: 3, mb: 4 }} aria-hidden="false">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            الفلاتر والبحث
          </Typography>
          <Button
            variant="outlined"
            size="small"
            aria-label="مسح الفلاتر"
            aria-hidden="false"
            tabIndex={0}
          >
            مسح الفلاتر
          </Button>
        </Box>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              placeholder="البحث في المراجعات..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="البحث في المراجعات"
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>الحالة</InputLabel>
              <Select
                value={statusFilter}
                label="الحالة"
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="فلتر الحالة"
              >
                <MenuItem value="all">جميع الحالات</MenuItem>
                <MenuItem value="pending">في الانتظار</MenuItem>
                <MenuItem value="approved">موافق عليه</MenuItem>
                <MenuItem value="rejected">مرفوض</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>التقييم</InputLabel>
              <Select
                value={ratingFilter}
                label="التقييم"
                onChange={(e) => setRatingFilter(e.target.value)}
                aria-label="فلتر التقييم"
              >
                <MenuItem value="all">جميع التقييمات</MenuItem>
                <MenuItem value="5">5 نجوم</MenuItem>
                <MenuItem value="4">4 نجوم</MenuItem>
                <MenuItem value="3">3 نجوم</MenuItem>
                <MenuItem value="2">2 نجوم</MenuItem>
                <MenuItem value="1">1 نجمة</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                display: 'flex',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'center',
              }}
            >
              تم العثور على {totalReviews} مراجعة
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        {loading && <LinearProgress />}

        {selectedItems.length > 0 && (
          <Toolbar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
            <Typography variant="subtitle1" sx={{ flex: '1 1 100%' }}>
              {selectedItems.length} محدد
            </Typography>
            <Button
              variant="outlined"
              size="small"
              onClick={() => handleBulkAction('approve')}
              sx={{ mr: 1 }}
              aria-label="الموافقة على المحدد"
              aria-hidden="false"
              tabIndex={0}
            >
              موافقة
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => handleBulkAction('reject')}
              sx={{ mr: 1 }}
              aria-label="رفض المحدد"
              aria-hidden="false"
              tabIndex={0}
            >
              رفض
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => handleBulkAction('export')}
              aria-label="تصدير المحدد"
              aria-hidden="false"
              tabIndex={0}
            >
              تصدير
            </Button>
          </Toolbar>
        )}

        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={
                    selectedItems.length > 0 && selectedItems.length < reviewsData.length
                  }
                  checked={reviewsData.length > 0 && selectedItems.length === reviewsData.length}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell>العميل</TableCell>
              <TableCell>رمز المنتج</TableCell>
              <TableCell>التقييم</TableCell>
              <TableCell>التعليق</TableCell>
              <TableCell>الحالة</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                تاريخ الإنشاء
              </TableCell>
              <TableCell>الإجراءات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: rowsPerPage }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Skeleton />
                  </TableCell>
                  <TableCell>
                    <Skeleton />
                  </TableCell>
                  <TableCell>
                    <Skeleton />
                  </TableCell>
                  <TableCell>
                    <Skeleton />
                  </TableCell>
                  <TableCell>
                    <Skeleton />
                  </TableCell>
                  <TableCell>
                    <Skeleton />
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                    <Skeleton />
                  </TableCell>
                  <TableCell>
                    <Skeleton />
                  </TableCell>
                </TableRow>
              ))
            ) : sortedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <Alert severity="info">لم يتم العثور على مراجعات</Alert>
                </TableCell>
              </TableRow>
            ) : (
              sortedData
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((review) => (
                  <TableRow key={review.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedItems.includes(review.id)}
                        onChange={() => handleSelectItem(review.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {review.customer_name || review.user?.name || 'زائر'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {review.product?.sku || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Rating value={review.rating} readOnly size="small" />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}
                      >
                        {review.comment}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          review.status === 'approved'
                            ? 'موافق عليه'
                            : review.status === 'rejected'
                            ? 'مرفوض'
                            : 'في الانتظار'
                        }
                        size="small"
                        color={
                          review.status === 'approved'
                            ? 'success'
                            : review.status === 'rejected'
                            ? 'error'
                            : 'warning'
                        }
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(review.created_at).toLocaleDateString('ar-EG')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <Tooltip title="عرض التفاصيل">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              handleView(review);
                            }}
                            aria-label="عرض المراجعة"
                          >
                            <VisibilityOutlined />
                          </IconButton>
                        </Tooltip>
                        {review.status !== 'approved' && (
                          <Tooltip title="موافقة">
                            <IconButton
                              size="small"
                              onClick={() => handleStatusUpdate(review, 'approved')}
                              color="success"
                              aria-label="موافقة"
                            >
                              <CheckCircleIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        {review.status !== 'rejected' && (
                          <Tooltip title="رفض">
                            <IconButton
                              size="small"
                              onClick={() => handleStatusUpdate(review, 'rejected')}
                              color="error"
                              aria-label="رفض"
                            >
                              <BlockIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="تعديل المراجعة">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              handleEdit(review);
                            }}
                            aria-label="تعديل المراجعة"
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف المراجعة">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              handleDelete(review);
                            }}
                            aria-label="حذف المراجعة"
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalReviews}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      {/* Edit Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="dialog-title"
        aria-describedby="dialog-description"
      >
        <DialogTitle id="dialog-title">تعديل المراجعة</DialogTitle>
        <DialogContent id="dialog-description">
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="العميل"
                value={selectedReview?.customer_name || selectedReview?.user?.name || ''}
                variant="outlined"
                helperText="اسم العميل"
                aria-label="اسم العميل"
                disabled
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="رمز المنتج"
                value={selectedReview?.product?.sku || ''}
                variant="outlined"
                helperText="رمز المنتج"
                aria-label="رمز المنتج"
                disabled
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="التعليق"
                multiline
                rows={3}
                value={selectedReview?.comment || ''}
                onChange={(e) => setSelectedReview({ ...selectedReview, comment: e.target.value })}
                variant="outlined"
                helperText="تعليق المراجعة"
                aria-label="تعليق المراجعة"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>التقييم</InputLabel>
                <Select
                  value={selectedReview?.rating || 5}
                  label="التقييم"
                  aria-label="تقييم المراجعة"
                  onChange={(e) => setSelectedReview({ ...selectedReview, rating: e.target.value })}
                >
                  <MenuItem value={1}>1 نجمة</MenuItem>
                  <MenuItem value={2}>2 نجوم</MenuItem>
                  <MenuItem value={3}>3 نجوم</MenuItem>
                  <MenuItem value={4}>4 نجوم</MenuItem>
                  <MenuItem value={5}>5 نجوم</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>الحالة</InputLabel>
                <Select
                  value={selectedReview?.status || 'pending'}
                  label="الحالة"
                  aria-label="حالة المراجعة"
                  onChange={(e) => setSelectedReview({ ...selectedReview, status: e.target.value })}
                >
                  <MenuItem value="pending">في الانتظار</MenuItem>
                  <MenuItem value="approved">موافق عليه</MenuItem>
                  <MenuItem value="rejected">مرفوض</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)} aria-label="إلغاء العملية">
            إلغاء
          </Button>
          <Button onClick={handleSave} variant="contained" aria-label="حفظ المراجعة">
            حفظ
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">حذف المراجعة</DialogTitle>
        <DialogContent id="delete-dialog-description">
          <Typography>
            هل أنت متأكد من حذف المراجعة من "{selectedReview?.customer}"؟ لا يمكن التراجع عن هذا
            الإجراء.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)} aria-label="إلغاء الحذف">
            إلغاء
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            aria-label="تأكيد الحذف"
          >
            حذف
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Drawer */}
      <Drawer
        anchor="right"
        open={viewDrawer}
        onClose={() => setViewDrawer(false)}
        sx={{ '& .MuiDrawer-paper': { width: 400 } }}
        aria-labelledby="drawer-title"
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 3 }} id="drawer-title">
            تفاصيل المراجعة
          </Typography>
          {selectedReview && (
            <List>
              <ListItem>
                <ListItemText primary="العميل" secondary={selectedReview.customer} />
              </ListItem>
              <ListItem>
                <ListItemText primary="رمز المنتج" secondary={selectedReview.sku} />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="التقييم"
                  secondary={<Rating value={selectedReview.rating} readOnly />}
                />
              </ListItem>
              <ListItem>
                <ListItemText primary="التعليق" secondary={selectedReview.comment} />
              </ListItem>
              <ListItem>
                <ListItemText primary="الحالة" secondary={selectedReview.status} />
              </ListItem>
              <ListItem>
                <ListItemText primary="تاريخ الإنشاء" secondary={selectedReview.createdAt} />
              </ListItem>
            </List>
          )}
        </Box>
      </Drawer>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      {/* Moderation Settings */}
      <Paper sx={{ p: 3, mt: 4 }} aria-hidden="false">
        <Typography variant="h6" gutterBottom>
          إعدادات المراجعة
        </Typography>
        <Divider sx={{ mb: 2 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <FormControl fullWidth size="small">
              <InputLabel>مستوى المراجعة</InputLabel>
              <Select
                value={formData.moderationLevel}
                label="مستوى المراجعة"
                onChange={(e) => setFormData({ ...formData, moderationLevel: e.target.value })}
                aria-label="مستوى المراجعة"
              >
                <MenuItem value="auto">تلقائي</MenuItem>
                <MenuItem value="manual">يدوي</MenuItem>
                <MenuItem value="hybrid">مختلط</MenuItem>
                <MenuItem value="disabled">معطل</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="حد المراجعة"
              type="number"
              value={formData.reviewThreshold}
              onChange={(e) => setFormData({ ...formData, reviewThreshold: e.target.value })}
              size="small"
              helperText="أقل تقييم للموافقة التلقائية على المراجعات"
              aria-label="حد المراجعة"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                />
              }
              label="المراجعة نشطة"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="معلومات الاتصال"
              multiline
              rows={2}
              value={formData.contactInfo}
              onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
              size="small"
              placeholder="تفاصيل الاتصال بفريق مراجعة المراجعات..."
              aria-label="معلومات الاتصال"
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ReviewsModeration;
