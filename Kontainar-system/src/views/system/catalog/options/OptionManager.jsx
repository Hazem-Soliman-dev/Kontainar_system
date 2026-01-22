import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Button,
  Card,
  CardContent,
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
  LinearProgress,
  Snackbar,
  Alert,
  Checkbox,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
  DeleteOutline as DeleteIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import optionsAPI from '../../../../api/system/options';
import ProductOptionManagerDialog from '../products/options/ProductOptionManagerDialog';
import ProductOptionValueDialog from '../products/options/ProductOptionValueDialog';

const OptionManager = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [optionsData, setOptionsData] = useState([]);
  const [totalOptions, setTotalOptions] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openValueDialog, setOpenValueDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null); // For single delete/edit
  const [selectedIds, setSelectedIds] = useState([]); // For bulk delete
  const [optionToEdit, setOptionToEdit] = useState(null); // Data for edit dialog
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Fetch options
  const fetchOptions = async () => {
    try {
      setLoading(true);
      const params = {
        page: page + 1,
        per_page: rowsPerPage,
        search: searchTerm,
        status: statusFilter,
      };

      const response = await optionsAPI.getAll(params);

      if (response && response.data) {
        setOptionsData(response.data.data);
        setTotalOptions(response.data.total);
      }
    } catch (error) {
      console.error('Error fetching options:', error);
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء جلب الخيارات',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOptions();
  }, [page, rowsPerPage, searchTerm, statusFilter]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleEdit = (option) => {
    setOptionToEdit(option);
    setOpenAddDialog(true);
  };

  const handleAddValue = (option) => {
    setSelectedOption(option);
    setOpenValueDialog(true);
  };

  const handleDeleteClick = (option) => {
    setSelectedOption(option);
    setOpenDeleteDialog(true);
  };

  const deleteOptions = async (ids) => {
    try {
      // Assuming API supports bulk delete or we iterate
      // Option 1: Iterate
      /*
      await Promise.all(ids.map(id => optionsAPI.delete(id)));
      */
      // Option 2: Bulk API if available (checking options.js - usually standard Resource destroy is single)
      // Let's iterate for now as safer default without checking backed deeply
      for (const id of ids) {
        await optionsAPI.delete(id);
      }

      setSnackbar({ open: true, message: 'تم حذف الخيارات المحددة بنجاح', severity: 'success' });
      setSelectedIds([]); // Clear selection
      setOpenDeleteDialog(false);
      fetchOptions();
    } catch (error) {
      console.error(error);
      setSnackbar({ open: true, message: 'حدث خطأ أثناء حذف الخيارات', severity: 'error' });
    }
  };

  const handleDeleteConfirm = async () => {
    if (selectedOption) {
      // Single delete
      await deleteOptions([selectedOption.id]);
      setSelectedOption(null);
    } else if (selectedIds.length > 0) {
      // Bulk delete
      await deleteOptions(selectedIds);
    }
    setOpenDeleteDialog(false);
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = optionsData.map((n) => n.id);
      setSelectedIds(newSelecteds);
      return;
    }
    setSelectedIds([]);
  };

  const handleClick = (event, id) => {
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

  const handleAddSuccess = () => {
    fetchOptions();
  };

  const handleValueAdded = () => {
    fetchOptions();
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
          مدير الخيارات
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          إدارة خيارات المنتجات (الألوان، المقاسات، وغيرها)
        </Typography>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link color="inherit" href="/system" underline="hover">
            <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            الرئيسية
          </Link>
          <Link color="inherit" href="/system/catalog" underline="hover">
            الكتالوج
          </Link>
          <Typography color="text.primary">مدير الخيارات</Typography>
        </Breadcrumbs>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          {selectedIds.length > 0 && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => {
                setSelectedOption(null); // Ensure not single delete mode
                setOpenDeleteDialog(true);
              }}
              sx={{ mr: 2 }}
            >
              حذف المحدد ({selectedIds.length})
            </Button>
          )}
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setOptionToEdit(null); // Reset edit state for adding new
              setOpenAddDialog(true);
            }}
          >
            إضافة خيار جديد
          </Button>
        </Box>
      </Box>

      {/* Filters & Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="البحث عن خيار..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
          <Grid size={{ xs: 12, md: 6 }} sx={{ textAlign: 'right' }}>
            <Tooltip title="تحديث البيانات">
              <IconButton onClick={fetchOptions}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        {loading && <LinearProgress />}
        <TableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    indeterminate={
                      selectedIds.length > 0 && selectedIds.length < optionsData.length
                    }
                    checked={optionsData.length > 0 && selectedIds.length === optionsData.length}
                    onChange={handleSelectAllClick}
                  />
                </TableCell>
                <TableCell>الاسم (عربي)</TableCell>
                <TableCell>الكود</TableCell>
                <TableCell>النوع</TableCell>
                <TableCell>الحالة</TableCell>
                <TableCell>عدد القيم</TableCell>
                <TableCell>الإجراءات</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {optionsData.length > 0 ? (
                optionsData.map((row) => (
                  <TableRow
                    key={row.id}
                    hover
                    role="checkbox"
                    aria-checked={selectedIds.indexOf(row.id) !== -1}
                    selected={selectedIds.indexOf(row.id) !== -1}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={selectedIds.indexOf(row.id) !== -1}
                        onChange={(event) => handleClick(event, row.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CategoryIcon color="action" fontSize="small" />
                        <Typography variant="subtitle2">{row.name?.ar || row.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={row.code} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>{row.type}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.status === 'active' ? 'نشط' : 'غير نشط'}
                        color={row.status === 'active' ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{row.values ? row.values.length : 0}</TableCell>
                    <TableCell>
                      <IconButton size="small" color="primary" onClick={() => handleEdit(row)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <Tooltip title="إضافة قيمة">
                        <IconButton size="small" color="info" onClick={() => handleAddValue(row)}>
                          <AddIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <IconButton size="small" color="error" onClick={() => handleDeleteClick(row)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <Typography variant="body1" color="text.secondary">
                      لا توجد خيارات متاحة.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalOptions}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="الصفوف في الصفحة:"
        />
      </Paper>

      {/* Add/Edit Dialog */}
      <ProductOptionManagerDialog
        open={openAddDialog}
        onClose={() => {
          setOpenAddDialog(false);
          setOptionToEdit(null);
        }}
        onOptionAdded={handleAddSuccess}
        optionToEdit={optionToEdit}
      />

      {/* Add Value Dialog */}
      <ProductOptionValueDialog
        open={openValueDialog}
        onClose={() => {
          setOpenValueDialog(false);
          setSelectedOption(null);
        }}
        optionId={selectedOption?.id}
        onValueAdded={handleValueAdded}
      />

      {/* Delete Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <DialogContentText>
            هل أنت متأكد من رغبتك في حذف{' '}
            {selectedOption
              ? `الخيار "${selectedOption?.name?.ar}"`
              : `الخيارات المحددة (${selectedIds.length})`}
            ؟ لا يمكن التراجع عن هذا الإجراء.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>إلغاء</Button>
          <Button onClick={handleDeleteConfirm} color="error" autoFocus>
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
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default OptionManager;
