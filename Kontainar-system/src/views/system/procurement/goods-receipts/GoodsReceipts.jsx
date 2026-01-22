import React, { useState, useEffect, useCallback } from 'react';
import { goodsReceiptsAPI } from '../../../../api/system/procurement';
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
  Breadcrumbs,
  Link,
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
  Checkbox,
  TableSortLabel,
  Menu,
  ListItemIcon,
  ListItemText,
  Drawer,
  List,
  ListItem,
  LinearProgress,
  Skeleton,
} from '@mui/material';
import {
  Add as AddIcon,
  EditOutlined as EditIcon,
  DeleteOutline as DeleteIcon,
  VisibilityOutlined as ViewIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Save as SaveIcon,
  Home as HomeIcon,
  LocalShipping as LocalShippingIcon,
  Download as DownloadIcon,
  AttachMoney as AttachMoneyIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
} from '@mui/icons-material';

const GoodsReceipts = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [sortBy, setSortBy] = useState('receiptDate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [density, setDensity] = useState('medium');
  const [anchorEl, setAnchorEl] = useState(null);

  // Mock data for goods receipts - replaced with state
  const [goodsReceiptsData, setGoodsReceiptsData] = useState([]);

  const receiptStatuses = [
    { value: 'pending', label: 'في الانتظار', color: 'warning' },
    { value: 'partial', label: 'جزئي', color: 'info' },
    { value: 'completed', label: 'مكتمل', color: 'success' },
    { value: 'rejected', label: 'مرفوض', color: 'error' },
    { value: 'cancelled', label: 'ملغي', color: 'default' },
  ];

  const suppliers = [
    'شركة التقنية المتقدمة',
    'مؤسسة الأجهزة المكتبية',
    'شركة المواد الخام الصناعية',
    'شركة الأثاث الفاخر',
    'شركة الخدمات اللوجستية',
  ];

  // Load goods receipts from API
  const loadGoodsReceipts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await goodsReceiptsAPI.getAll({ per_page: 100 });
      if (response.success && response.data) {
        const receipts = response.data.data || response.data;
        const transformedReceipts = receipts.map(rec => ({
          id: rec.id,
          receiptNumber: rec.receipt_number || `GR-${rec.id}`,
          purchaseOrderNumber: rec.purchase_order_number || '',
          supplier: rec.supplier_name || rec.supplier?.name || '',
          supplierCode: rec.supplier_code || '',
          receiptDate: rec.receipt_date || rec.created_at || '',
          expectedDate: rec.expected_date || '',
          status: rec.status || 'pending',
          totalItems: rec.total_items || 0,
          receivedItems: rec.received_items || 0,
          pendingItems: rec.pending_items || 0,
          totalValue: parseFloat(rec.total_value) || 0,
          currency: rec.currency || 'SAR',
          warehouse: rec.warehouse_name || rec.warehouse || '',
          warehouseCode: rec.warehouse_code || '',
          receivedBy: rec.received_by || '',
          receivedByEmail: rec.received_by_email || '',
          receivedByPhone: rec.received_by_phone || '',
          notes: rec.notes || '',
          items: rec.items || [],
          documents: rec.documents || [],
          qualityCheck: rec.quality_check || {},
          createdBy: rec.created_by || '',
          createdDate: rec.created_at?.split('T')[0] || '',
          lastModified: rec.updated_at?.split('T')[0] || '',
        }));
        setGoodsReceiptsData(transformedReceipts);
      }
    } catch (err) {
      console.error('Error loading goods receipts:', err);
      setError(err.message || 'حدث خطأ أثناء تحميل سندات الاستلام');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGoodsReceipts();
  }, [loadGoodsReceipts]);

  const warehouses = [
    'مستودع الرياض الرئيسي',
    'مستودع جدة التجاري',
    'مستودع الدمام الصناعي',
    'مستودع الطائف الجبلي',
    'مستودع الخبر الساحلي',
  ];

  const notify = (action, details) => {
    setSnackbar({
      open: true,
      message: `تم تنفيذ: ${action} - ${details}`,
      severity: 'success',
    });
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
      setSelectedItems(filteredData.map((item) => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  };

  const handleBulkAction = (action) => {
    notify(`${action} الاستلامات`, `${selectedItems.length} استلام`);
    setSelectedItems([]);
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const handleView = (receipt) => {
    setSelectedReceipt(receipt);
    setOpenViewDialog(true);
  };

  const handleEdit = (receipt) => {
    setSelectedReceipt(receipt);
    setOpenDialog(true);
  };

  const handleDelete = (receipt) => {
    setSelectedReceipt(receipt);
    setOpenDeleteDialog(true);
  };

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOpenDialog(false);
      notify('تحديث الاستلام', selectedReceipt ? 'تم تحديث الاستلام' : 'تم إضافة الاستلام');
    }, 1000);
  };

  const handleDeleteConfirm = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOpenDeleteDialog(false);
      notify('حذف الاستلام', 'تم حذف الاستلام');
    }, 1000);
  };

  const handleExport = () => {
    notify('تصدير الاستلامات', 'تم تصدير البيانات');
  };

  const handleDensityChange = (newDensity) => {
    setDensity(newDensity);
  };

  const filteredData = goodsReceiptsData.filter((item) => {
    const matchesSearch =
      item.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.purchaseOrderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.warehouse.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesSupplier = supplierFilter === 'all' || item.supplier === supplierFilter;
    return matchesSearch && matchesStatus && matchesSupplier;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  const getStatusColor = (status) => {
    const statusInfo = receiptStatuses.find((s) => s.value === status);
    return statusInfo ? statusInfo.color : 'default';
  };

  const getStatusLabel = (status) => {
    const statusInfo = receiptStatuses.find((s) => s.value === status);
    return statusInfo ? statusInfo.label : status;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDensityProps = () => {
    switch (density) {
      case 'compact':
        return { size: 'small' };
      case 'comfortable':
        return { size: 'medium' };
      default:
        return { size: 'small' };
    }
  };

  const totalReceipts = goodsReceiptsData.length;
  const completedReceipts = goodsReceiptsData.filter(
    (receipt) => receipt.status === 'completed',
  ).length;
  const pendingReceipts = goodsReceiptsData.filter(
    (receipt) => receipt.status === 'pending',
  ).length;
  const totalValue = goodsReceiptsData.reduce((sum, receipt) => sum + receipt.totalValue, 0);

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom color="primary.main">
          استلام البضائع
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          إدارة وتتبع استلام البضائع من الموردين مع مراقبة الجودة والحالة.
        </Typography>
        <Breadcrumbs>
          <Link color="inherit" href="/system">
            <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            لوحة التحكم
          </Link>
          <Link color="inherit" href="/system/procurement">
            المشتريات والموردين
          </Link>
          <Typography color="text.primary">استلام البضائع</Typography>
        </Breadcrumbs>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(25, 118, 210, 0.05) 100%)',
              border: '1px solid rgba(25, 118, 210, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(25, 118, 210, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48, mr: 2 }}>
                  <LocalShippingIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                {totalReceipts}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                إجمالي الاستلامات
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.05) 100%)',
              border: '1px solid rgba(76, 175, 80, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(76, 175, 80, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', width: 48, height: 48, mr: 2 }}>
                  <CheckCircleIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main', mb: 1 }}>
                {completedReceipts}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                مكتملة
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(255, 152, 0, 0.1) 0%, rgba(255, 152, 0, 0.05) 100%)',
              border: '1px solid rgba(255, 152, 0, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(255, 152, 0, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', width: 48, height: 48, mr: 2 }}>
                  <PendingIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'warning.main', mb: 1 }}>
                {pendingReceipts}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                في الانتظار
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(244, 67, 54, 0.1) 0%, rgba(244, 67, 54, 0.05) 100%)',
              border: '1px solid rgba(244, 67, 54, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(244, 67, 54, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'error.main', width: 48, height: 48, mr: 2 }}>
                  <AttachMoneyIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'error.main', mb: 1 }}>
                {formatCurrency(totalValue)}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                إجمالي القيمة
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Toolbar>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="البحث في الاستلامات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>الحالة</InputLabel>
                <Select
                  value={statusFilter}
                  label="الحالة"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">جميع الحالات</MenuItem>
                  {receiptStatuses.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>المورد</InputLabel>
                <Select
                  value={supplierFilter}
                  label="المورد"
                  onChange={(e) => setSupplierFilter(e.target.value)}
                >
                  <MenuItem value="all">جميع الموردين</MenuItem>
                  {suppliers.map((supplier) => (
                    <MenuItem key={supplier} value={supplier}>
                      {supplier}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 2 }}>
              <Button
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setSupplierFilter('all');
                }}
                fullWidth
              >
                إعادة تعيين
              </Button>
            </Grid>
            <Grid size={{ xs: 12, md: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                تم العثور على {filteredData.length}
              </Typography>
            </Grid>
          </Grid>
        </Toolbar>
      </Paper>

      {/* Content */}
      <Paper>
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1 }}>
            قائمة استلام البضائع
          </Typography>
          {selectedItems.length > 0 && (
            <Box sx={{ mr: 2 }}>
              <Button size="small" onClick={() => handleBulkAction('تأكيد')} sx={{ mr: 1 }}>
                تأكيد ({selectedItems.length})
              </Button>
              <Button size="small" color="error" onClick={() => handleBulkAction('حذف')}>
                حذف ({selectedItems.length})
              </Button>
            </Box>
          )}
          <Tooltip title="تصدير CSV">
            <IconButton onClick={handleExport} sx={{ mr: 1 }}>
              <DownloadIcon />
            </IconButton>
          </Tooltip>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)}>
            إضافة استلام
          </Button>
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 2 }}>
            <LinearProgress />
            {[...Array(3)].map((_, index) => (
              <Skeleton key={index} height={60} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : error ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="error">خطأ في تحميل الاستلامات. يرجى المحاولة مرة أخرى.</Alert>
          </Box>
        ) : sortedData.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="info">لم يتم العثور على استلامات. أضف أول استلام.</Alert>
          </Box>
        ) : (
          <>
            <Table {...getDensityProps()}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedItems.length === sortedData.length && sortedData.length > 0}
                      indeterminate={
                        selectedItems.length > 0 && selectedItems.length < sortedData.length
                      }
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'receiptNumber'}
                      direction={sortBy === 'receiptNumber' ? sortOrder : 'asc'}
                      onClick={() => handleSort('receiptNumber')}
                    >
                      رقم الاستلام
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'supplier'}
                      direction={sortBy === 'supplier' ? sortOrder : 'asc'}
                      onClick={() => handleSort('supplier')}
                    >
                      المورد
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'status'}
                      direction={sortBy === 'status' ? sortOrder : 'asc'}
                      onClick={() => handleSort('status')}
                    >
                      الحالة
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'receiptDate'}
                      direction={sortBy === 'receiptDate' ? sortOrder : 'asc'}
                      onClick={() => handleSort('receiptDate')}
                    >
                      تاريخ الاستلام
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'warehouse'}
                      direction={sortBy === 'warehouse' ? sortOrder : 'asc'}
                      onClick={() => handleSort('warehouse')}
                    >
                      المستودع
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'totalValue'}
                      direction={sortBy === 'totalValue' ? sortOrder : 'asc'}
                      onClick={() => handleSort('totalValue')}
                    >
                      إجمالي القيمة
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedItems.includes(item.id)}
                          onChange={() => handleSelectItem(item.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {item.receiptNumber}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.purchaseOrderNumber}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">{item.supplier}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.supplierCode}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(item.status)}
                          size="small"
                          color={getStatusColor(item.status)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{formatDate(item.receiptDate)}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{item.warehouse}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {formatCurrency(item.totalValue)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Tooltip title="عرض التفاصيل" arrow>
                            <IconButton size="small" onClick={() => handleView(item)}>
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="تعديل الاستلام" arrow>
                            <IconButton size="small" onClick={() => handleEdit(item)}>
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف الاستلام" arrow>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(item)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={sortedData.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{selectedReceipt ? 'تعديل الاستلام' : 'إضافة استلام جديد'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="رقم الاستلام"
                placeholder="GR-2024-001"
                defaultValue={selectedReceipt?.receiptNumber || ''}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="رقم أمر الشراء"
                placeholder="PO-2024-001"
                defaultValue={selectedReceipt?.purchaseOrderNumber || ''}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>المورد</InputLabel>
                <Select label="المورد" defaultValue={selectedReceipt?.supplier || ''}>
                  {suppliers.map((supplier) => (
                    <MenuItem key={supplier} value={supplier}>
                      {supplier}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>المستودع</InputLabel>
                <Select label="المستودع" defaultValue={selectedReceipt?.warehouse || ''}>
                  {warehouses.map((warehouse) => (
                    <MenuItem key={warehouse} value={warehouse}>
                      {warehouse}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="تاريخ الاستلام"
                defaultValue={selectedReceipt?.receiptDate || ''}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="التاريخ المتوقع"
                defaultValue={selectedReceipt?.expectedDate || ''}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>الحالة</InputLabel>
                <Select label="الحالة" defaultValue={selectedReceipt?.status || 'pending'}>
                  {receiptStatuses.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="إجمالي القيمة"
                placeholder="150000"
                defaultValue={selectedReceipt?.totalValue || ''}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="المستلم بواسطة"
                placeholder="أدخل اسم المستلم"
                defaultValue={selectedReceipt?.receivedBy || ''}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="البريد الإلكتروني"
                placeholder="receiver@company.com"
                defaultValue={selectedReceipt?.receivedByEmail || ''}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="رقم الهاتف"
                placeholder="+966501234567"
                defaultValue={selectedReceipt?.receivedByPhone || ''}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="الملاحظات"
                placeholder="أدخل ملاحظات حول الاستلام"
                defaultValue={selectedReceipt?.notes || ''}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>إلغاء</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={loading}
            startIcon={<SaveIcon />}
          >
            {loading ? 'جاري الحفظ...' : 'حفظ'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>حذف الاستلام</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            هل أنت متأكد من حذف هذا الاستلام؟
          </Typography>
          {selectedReceipt && (
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2">{selectedReceipt.receiptNumber}</Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedReceipt.supplier} - {formatDate(selectedReceipt.receiptDate)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>إلغاء</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
            disabled={loading}
          >
            {loading ? 'جاري الحذف...' : 'حذف'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Drawer */}
      <Drawer
        anchor="right"
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        sx={{ '& .MuiDrawer-paper': { width: 600 } }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            تفاصيل الاستلام
          </Typography>
          {selectedReceipt && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ width: 60, height: 60, mr: 2, bgcolor: 'primary.main' }}>
                  <LocalShippingIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6">{selectedReceipt.receiptNumber}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedReceipt.purchaseOrderNumber}
                  </Typography>
                </Box>
              </Box>
              <Divider sx={{ my: 2 }} />
              <List dense>
                <ListItem>
                  <ListItemText primary="رقم الاستلام" secondary={selectedReceipt.receiptNumber} />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="رقم أمر الشراء"
                    secondary={selectedReceipt.purchaseOrderNumber}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText primary="المورد" secondary={selectedReceipt.supplier} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="كود المورد" secondary={selectedReceipt.supplierCode} />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="الحالة"
                    secondary={getStatusLabel(selectedReceipt.status)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="تاريخ الاستلام"
                    secondary={formatDate(selectedReceipt.receiptDate)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="التاريخ المتوقع"
                    secondary={formatDate(selectedReceipt.expectedDate)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText primary="المستودع" secondary={selectedReceipt.warehouse} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="كود المستودع" secondary={selectedReceipt.warehouseCode} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="المستلم بواسطة" secondary={selectedReceipt.receivedBy} />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="البريد الإلكتروني"
                    secondary={selectedReceipt.receivedByEmail}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText primary="رقم الهاتف" secondary={selectedReceipt.receivedByPhone} />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="إجمالي العناصر"
                    secondary={`${selectedReceipt.totalItems} عنصر`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="العناصر المستلمة"
                    secondary={`${selectedReceipt.receivedItems} عنصر`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="العناصر المعلقة"
                    secondary={`${selectedReceipt.pendingItems} عنصر`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="إجمالي القيمة"
                    secondary={formatCurrency(selectedReceipt.totalValue)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText primary="العملة" secondary={selectedReceipt.currency} />
                </ListItem>
              </List>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                العناصر
              </Typography>
              <List dense>
                {selectedReceipt.items.map((item, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={item.productName}
                      secondary={`${item.receivedQuantity}/${item.quantity} - ${formatCurrency(
                        item.totalPrice,
                      )}`}
                    />
                  </ListItem>
                ))}
              </List>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                المستندات
              </Typography>
              <List dense>
                {selectedReceipt.documents.map((doc, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={doc.name}
                      secondary={`${doc.type.toUpperCase()} - ${doc.size} - ${formatDate(
                        doc.uploadedDate,
                      )}`}
                    />
                  </ListItem>
                ))}
              </List>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                فحص الجودة
              </Typography>
              <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1, mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>الحالة:</strong>{' '}
                  {selectedReceipt.qualityCheck.status === 'passed'
                    ? 'نجح'
                    : selectedReceipt.qualityCheck.status === 'failed'
                    ? 'فشل'
                    : 'في الانتظار'}
                </Typography>
                {selectedReceipt.qualityCheck.checkedBy && (
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>فحص بواسطة:</strong> {selectedReceipt.qualityCheck.checkedBy}
                  </Typography>
                )}
                {selectedReceipt.qualityCheck.checkedDate && (
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>تاريخ الفحص:</strong>{' '}
                    {formatDate(selectedReceipt.qualityCheck.checkedDate)}
                  </Typography>
                )}
                <Typography variant="body2">
                  <strong>الملاحظات:</strong> {selectedReceipt.qualityCheck.notes}
                </Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                الملاحظات
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {selectedReceipt.notes}
              </Typography>
            </Box>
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
    </Box>
  );
};

export default GoodsReceipts;
