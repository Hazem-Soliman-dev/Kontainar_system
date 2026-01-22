import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Toolbar,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Divider,
  Stack,
  Avatar,
  LinearProgress,
  Checkbox,
  TableSortLabel,
  ListItemText,
  List,
  ListItem,
} from '@mui/material';
import {
  Search as SearchIcon,
  Assignment as AssignmentIcon,
  HourglassEmpty as HourglassEmptyIcon,
  CheckCircle as CheckCircleIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Cancel as CancelIcon,
  VisibilityOutlined as ViewIcon,
  Refresh as RefreshIcon,
  Store as StoreIcon,
} from '@mui/icons-material';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/shared/breadcrumb/Breadcrumb';

const BCrumb = [
  {
    to: '/main-store',
    title: 'الرئيسية',
  },
  {
    title: 'إشراف وموافقة المتاجر الفرعية',
  },
];

const SubstoresApprovals = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openApproveDialog, setOpenApproveDialog] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [sortBy, setSortBy] = useState('createdDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [approvals, setApprovals] = useState([]);
  const [rejectReason, setRejectReason] = useState('');

  // تحميل طلبات الموافقة من localStorage
  useEffect(() => {
    const loadApprovals = () => {
      try {
        const stored = localStorage.getItem('subStoreApprovals');
        if (stored) {
          const parsed = JSON.parse(stored);
          setApprovals(parsed);
        } else {
          // Mock data
          const mockData = [
            {
              id: 1,
              type: 'store_creation',
              storeName: 'متجر الرياض الجديد',
              storeCode: 'riyadh-new',
              requester: 'أحمد محمد علي',
              requesterEmail: 'ahmed@example.com',
              status: 'pending',
              priority: 'high',
              createdDate: '2024-01-15T10:30:00',
              description: 'طلب إنشاء متجر جديد في منطقة الرياض',
            },
            {
              id: 2,
              type: 'store_modification',
              storeName: 'متجر الإلكترونيات',
              storeCode: 'electronics',
              requester: 'فاطمة أحمد',
              requesterEmail: 'fatima@example.com',
              status: 'approved',
              priority: 'medium',
              createdDate: '2024-01-14T14:20:00',
              approvedDate: '2024-01-15T09:00:00',
              description: 'طلب تعديل إعدادات المتجر',
            },
          ];
          localStorage.setItem('subStoreApprovals', JSON.stringify(mockData));
          setApprovals(mockData);
        }
      } catch (error) {
        console.error('Error loading approvals:', error);
        setApprovals([]);
      }
    };

    loadApprovals();
  }, []);

  // فلترة وترتيب الطلبات
  const filteredAndSortedApprovals = useMemo(() => {
    let filtered = approvals.filter((approval) => {
      const matchesSearch =
        (approval.storeName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (approval.requester || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (approval.storeCode || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || approval.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    // ترتيب الطلبات
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'createdDate') {
        aValue = new Date(aValue || 0).getTime();
        bValue = new Date(bValue || 0).getTime();
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [approvals, searchTerm, statusFilter, sortBy, sortOrder]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const handleApprove = () => {
    setLoading(true);

    try {
      const updatedApprovals = approvals.map((approval) =>
        approval.id === selectedApproval.id
          ? {
              ...approval,
              status: 'approved',
              approvedDate: new Date().toISOString(),
              approvedBy: 'المدير العام',
            }
          : approval,
      );

      localStorage.setItem('subStoreApprovals', JSON.stringify(updatedApprovals));
      setApprovals(updatedApprovals);

      // إذا كان الطلب لإنشاء متجر جديد، أضفه للمتاجر
      if (selectedApproval.type === 'store_creation') {
        const subStores = JSON.parse(localStorage.getItem('subStoresData') || '[]');
        const newStore = {
          id: Date.now(),
          name: selectedApproval.storeName,
          nameEn: selectedApproval.storeName,
          code: selectedApproval.storeCode,
          status: 'active',
          createdAt: new Date().toISOString(),
          totalProducts: 0,
          totalOrders: 0,
          totalRevenue: 0,
        };
        subStores.push(newStore);
        localStorage.setItem('subStoresData', JSON.stringify(subStores));
        window.dispatchEvent(new Event('subStoresUpdated'));
      }

      setLoading(false);
      setOpenApproveDialog(false);
      setSelectedApproval(null);
      setSnackbar({
        open: true,
        message: 'تم الموافقة على الطلب بنجاح',
        severity: 'success',
      });
    } catch (error) {
      console.error('Error approving:', error);
      setLoading(false);
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء الموافقة',
        severity: 'error',
      });
    }
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال سبب الرفض',
        severity: 'warning',
      });
      return;
    }

    setLoading(true);

    try {
      const updatedApprovals = approvals.map((approval) =>
        approval.id === selectedApproval.id
          ? {
              ...approval,
              status: 'rejected',
              rejectedDate: new Date().toISOString(),
              rejectedBy: 'المدير العام',
              rejectReason: rejectReason,
            }
          : approval,
      );

      localStorage.setItem('subStoreApprovals', JSON.stringify(updatedApprovals));
      setApprovals(updatedApprovals);

      setLoading(false);
      setOpenRejectDialog(false);
      setSelectedApproval(null);
      setRejectReason('');
      setSnackbar({
        open: true,
        message: 'تم رفض الطلب',
        severity: 'info',
      });
    } catch (error) {
      console.error('Error rejecting:', error);
      setLoading(false);
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء الرفض',
        severity: 'error',
      });
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
    setLoading(false);
    setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'قيد الانتظار',
      approved: 'موافق عليه',
      rejected: 'مرفوض',
    };
    return labels[status] || status;
  };

  const getTypeLabel = (type) => {
    const labels = {
      store_creation: 'إنشاء متجر',
      store_modification: 'تعديل متجر',
      store_deletion: 'حذف متجر',
    };
    return labels[type] || type;
  };

  const stats = useMemo(() => {
    const totalApprovals = approvals.length;
    const pendingApprovals = approvals.filter((a) => a.status === 'pending').length;
    const approvedApprovals = approvals.filter((a) => a.status === 'approved').length;
    const rejectedApprovals = approvals.filter((a) => a.status === 'rejected').length;

    return {
      totalApprovals,
      pendingApprovals,
      approvedApprovals,
      rejectedApprovals,
    };
  }, [approvals]);

  return (
    <PageContainer
      title="إشراف وموافقة المتاجر الفرعية"
      description="إدارة طلبات الموافقة على المتاجر الفرعية"
    >
      <Breadcrumb title="إشراف وموافقة المتاجر الفرعية" items={BCrumb} />

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <AssignmentIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {stats.totalApprovals}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    إجمالي الطلبات
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <HourglassEmptyIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {stats.pendingApprovals}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    قيد الانتظار
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <CheckCircleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {stats.approvedApprovals}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    موافق عليه
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar sx={{ bgcolor: 'error.main' }}>
                  <CancelIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {stats.rejectedApprovals}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    مرفوض
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="البحث في الطلبات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="pending">قيد الانتظار</MenuItem>
                <MenuItem value="approved">موافق عليه</MenuItem>
                <MenuItem value="rejected">مرفوض</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                تحديث
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Approvals Table */}
      <Paper>
        <Toolbar sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ flex: 1 }}>
            طلبات الموافقة ({filteredAndSortedApprovals.length})
          </Typography>
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              جاري التحميل...
            </Typography>
          </Box>
        ) : filteredAndSortedApprovals.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              لا توجد طلبات موافقة
            </Typography>
            <Typography variant="body2" color="text.secondary">
              لا توجد طلبات موافقة حالياً
            </Typography>
          </Box>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'createdDate'}
                      direction={sortBy === 'createdDate' ? sortOrder : 'asc'}
                      onClick={() => handleSort('createdDate')}
                    >
                      تاريخ الطلب
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>نوع الطلب</TableCell>
                  <TableCell>اسم المتجر</TableCell>
                  <TableCell>المقدم</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'status'}
                      direction={sortBy === 'status' ? sortOrder : 'asc'}
                      onClick={() => handleSort('status')}
                    >
                      الحالة
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAndSortedApprovals
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((approval) => (
                    <TableRow key={approval.id} hover>
                      <TableCell>
                        <Typography variant="body2">
                          {approval.createdDate
                            ? new Date(approval.createdDate).toLocaleString('en-US', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={getTypeLabel(approval.type)} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <StoreIcon fontSize="small" color="action" />
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {approval.storeName || '-'}
                          </Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          {approval.storeCode || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {approval.requester || '-'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {approval.requesterEmail || '-'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(approval.status)}
                          size="small"
                          color={getStatusColor(approval.status)}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="عرض التفاصيل">
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedApproval(approval);
                                setOpenViewDialog(true);
                              }}
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          {approval.status === 'pending' && (
                            <>
                              <Tooltip title="موافقة">
                                <IconButton
                                  size="small"
                                  color="success"
                                  onClick={() => {
                                    setSelectedApproval(approval);
                                    setOpenApproveDialog(true);
                                  }}
                                >
                                  <CheckIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="رفض">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => {
                                    setSelectedApproval(approval);
                                    setRejectReason('');
                                    setOpenRejectDialog(true);
                                  }}
                                >
                                  <CloseIcon />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredAndSortedApprovals.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* View Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="md"
        fullWidth
        disableEnforceFocus
        disableAutoFocus
        disableRestoreFocus
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'info.main' }}>
              <ViewIcon />
            </Avatar>
            <Box>
              <Typography variant="h6">تفاصيل الطلب</Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedApproval?.storeName || '-'}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedApproval && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  نوع الطلب:
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, mb: 2 }}>
                  {getTypeLabel(selectedApproval.type)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  الحالة:
                </Typography>
                <Chip
                  label={getStatusLabel(selectedApproval.status)}
                  size="small"
                  color={getStatusColor(selectedApproval.status)}
                  sx={{ mb: 2 }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  اسم المتجر:
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, mb: 2 }}>
                  {selectedApproval.storeName || '-'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  كود المتجر:
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ fontWeight: 500, mb: 2, fontFamily: 'monospace' }}
                >
                  {selectedApproval.storeCode || '-'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  المقدم:
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, mb: 2 }}>
                  {selectedApproval.requester || '-'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {selectedApproval.requesterEmail || '-'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  تاريخ الطلب:
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500, mb: 2 }}>
                  {selectedApproval.createdDate
                    ? new Date(selectedApproval.createdDate).toLocaleString('en-US', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '-'}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant="body2" color="text.secondary">
                  الوصف:
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {selectedApproval.description || '-'}
                </Typography>
              </Grid>
              {selectedApproval.rejectReason && (
                <Grid size={{ xs: 12 }}>
                  <Alert severity="error">
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                      سبب الرفض:
                    </Typography>
                    <Typography variant="body2">{selectedApproval.rejectReason}</Typography>
                  </Alert>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setOpenViewDialog(false)} variant="outlined">
            إغلاق
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog
        open={openApproveDialog}
        onClose={() => setOpenApproveDialog(false)}
        maxWidth="xs"
        fullWidth
        disableEnforceFocus
        disableAutoFocus
        disableRestoreFocus
      >
        <DialogTitle>تأكيد الموافقة</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="body1" gutterBottom>
              هل أنت متأكد من الموافقة على هذا الطلب؟
            </Typography>
            <Typography variant="body2" color="success.main" fontWeight={600}>
              {selectedApproval?.storeName || 'المتجر'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenApproveDialog(false)}>إلغاء</Button>
          <Button variant="contained" color="success" onClick={handleApprove} disabled={loading}>
            {loading ? 'جاري المعالجة...' : 'موافقة'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog
        open={openRejectDialog}
        onClose={() => setOpenRejectDialog(false)}
        maxWidth="sm"
        fullWidth
        disableEnforceFocus
        disableAutoFocus
        disableRestoreFocus
      >
        <DialogTitle>رفض الطلب</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ pt: 1 }}>
            <Typography variant="body1" gutterBottom>
              المتجر: <strong>{selectedApproval?.storeName || '-'}</strong>
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="سبب الرفض"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              required
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRejectDialog(false)}>إلغاء</Button>
          <Button variant="contained" color="error" onClick={handleReject} disabled={loading}>
            {loading ? 'جاري المعالجة...' : 'رفض'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default SubstoresApprovals;
