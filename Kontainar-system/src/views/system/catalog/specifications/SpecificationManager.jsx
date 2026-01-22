import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Button,
  Card,
  Grid,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  TablePagination,
  Stack,
  useTheme,
  alpha,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  Snackbar,
  Alert,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  DeleteOutline as DeleteIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import specificationsAPI from '../../../../api/system/specifications';
import SpecificationDialog from './SpecificationDialog';

const SpecificationManager = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [specificationsData, setSpecificationsData] = useState([]);
  const [totalSpecifications, setTotalSpecifications] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedSpecification, setSelectedSpecification] = useState(null); // For single delete/edit
  const [specificationToEdit, setSpecificationToEdit] = useState(null); // Data for edit dialog
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [selectedIds, setSelectedIds] = useState([]);

  // Selection Handlers
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = specificationsData.map((n) => n.id);
      setSelectedIds(newSelecteds);
      return;
    }
    setSelectedIds([]);
  };

  const handleSelectClick = (event, id) => {
    const selectedIndex = selectedIds.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedIds, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedIds.slice(1));
    } else if (selectedIndex === selectedIds.length - 1) {
      newSelected = newSelected.concat(selectedIds.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedIds.slice(0, selectedIndex),
        selectedIds.slice(selectedIndex + 1),
      );
    }

    setSelectedIds(newSelected);
  };

  // Form State
  const [formData, setFormData] = useState({
    name: { ar: '', en: '' },
    status: true,
  });

  // Fetch specifications
  const fetchSpecifications = async () => {
    try {
      setLoading(true);
      const params = {
        page: page + 1,
        per_page: rowsPerPage,
        search: searchTerm,
        status: statusFilter,
      };

      const response = await specificationsAPI.getAll(params);

      if (response && response.data) {
        setSpecificationsData(response.data);
        setTotalSpecifications(response.total);
      }
    } catch (error) {
      console.error('Error fetching specifications:', error);
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء جلب المواصفات',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpecifications();
  }, [page, rowsPerPage, searchTerm, statusFilter]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleOpenAddDialog = () => {
    setSpecificationToEdit(null);
    setOpenAddDialog(true);
  };

  const handleOpenEditDialog = (specification) => {
    setSpecificationToEdit(specification);
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setSpecificationToEdit(null);
  };

  const handleSaveSuccess = () => {
    fetchSpecifications();
    setOpenAddDialog(false);
    setSnackbar({
      open: true,
      message: 'تم حفظ المواصفة بنجاح',
      severity: 'success',
    });
  };

  const handleDeleteSpecification = async () => {
    try {
      if (selectedSpecification) {
        await specificationsAPI.delete(selectedSpecification.id);
        setSnackbar({
          open: true,
          message: 'تم حذف المواصفة بنجاح',
          severity: 'success',
        });
      } else if (selectedIds.length > 0) {
        // Bulk delete
        // Assuming API doesn't support bulk delete, we loop.
        // If API supported it: await specificationsAPI.bulkDelete({ ids: selectedIds });
        await Promise.all(selectedIds.map((id) => specificationsAPI.delete(id)));
        setSnackbar({
          open: true,
          message: `تم حذف ${selectedIds.length} مواصفة بنجاح`,
          severity: 'success',
        });
        setSelectedIds([]);
      }

      setOpenDeleteDialog(false);
      setSelectedSpecification(null);
      fetchSpecifications();
    } catch (error) {
      console.error('Error deleting specification:', error);
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حذف المواصفة',
        severity: 'error',
      });
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header and Bulk Actions */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
              إدارة المواصفات
            </Typography>
            <Typography variant="body1" color="text.secondary">
              إدارة المواصفات الفنية للمنتجات (مثل: حجم الشاشة، المعالج، الذاكرة)
            </Typography>
          </Box>
          <Stack direction="row" spacing={2}>
            {selectedIds.length > 0 && (
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => {
                  setSelectedSpecification(null);
                  setOpenDeleteDialog(true);
                }}
              >
                حذف المحدد ({selectedIds.length})
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenAddDialog}
              sx={{ px: 4, py: 1.5, borderRadius: 2 }}
            >
              إضافة مواصفة جديدة
            </Button>
          </Stack>
        </Box>

        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
          <Link
            color="inherit"
            href="/system/dashboard"
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            لوحة التحكم
          </Link>
          <Link color="inherit" href="/system/catalog">
            الكتالوج
          </Link>
          <Typography color="text.primary">المواصفات</Typography>
        </Breadcrumbs>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3, p: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="البحث عن مواصفة..."
              value={searchTerm}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
              size="small"
            />
          </Grid>
        </Grid>
      </Card>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    indeterminate={
                      selectedIds.length > 0 && selectedIds.length < specificationsData.length
                    }
                    checked={
                      specificationsData.length > 0 &&
                      selectedIds.length === specificationsData.length
                    }
                    onChange={handleSelectAllClick}
                    inputProps={{
                      'aria-label': 'select all desserts',
                    }}
                  />
                </TableCell>
                <TableCell>الاسم (عربي)</TableCell>
                <TableCell>الاسم (إنجليزي)</TableCell>
                <TableCell>الحالة</TableCell>
                <TableCell align="right">الإجراءات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : specificationsData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                    <Typography color="text.secondary">لا توجد مواصفات</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                specificationsData.map((spec) => {
                  const isSelected = selectedIds.indexOf(spec.id) !== -1;
                  return (
                    <TableRow
                      key={spec.id}
                      hover
                      role="checkbox"
                      aria-checked={isSelected}
                      selected={isSelected}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="primary"
                          checked={isSelected}
                          onChange={(event) => handleSelectClick(event, spec.id)}
                        />
                      </TableCell>
                      <TableCell>{spec.name?.ar || spec.nameAr}</TableCell>
                      <TableCell>{spec.name?.en || spec.nameEn}</TableCell>
                      <TableCell>
                        <Chip
                          label={spec.status ? 'نشط' : 'غير نشط'}
                          color={spec.status ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="تعديل">
                          <IconButton color="primary" onClick={() => handleOpenEditDialog(spec)}>
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                          <IconButton
                            color="error"
                            onClick={() => {
                              setSelectedSpecification(spec);
                              setOpenDeleteDialog(true);
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalSpecifications}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="الصفوف في الصفحة:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} من ${count !== -1 ? count : `أكثر من ${to}`}`
          }
        />
      </Card>

      {/* Add/Edit Dialog */}
      <SpecificationDialog
        open={openAddDialog}
        onClose={handleCloseAddDialog}
        specificationToEdit={specificationToEdit}
        onSave={handleSaveSuccess}
      />

      {/* Delete Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {selectedSpecification
              ? 'هل أنت متأكد من أنك تريد حذف هذه المواصفة؟ لا يمكن التراجع عن هذا الإجراء.'
              : `هل أنت متأكد من أنك تريد حذف ${selectedIds.length} مواصفة محددة؟ لا يمكن التراجع عن هذا الإجراء.`}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>إلغاء</Button>
          <Button onClick={handleDeleteSpecification} color="error" autoFocus>
            حذف
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SpecificationManager;
