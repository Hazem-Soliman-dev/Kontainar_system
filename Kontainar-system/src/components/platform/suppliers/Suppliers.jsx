import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Paper,
  Stack,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  FileUpload as ImportIcon,
  FileDownload as ExportIcon,
  Add as AddIcon,
  SwapVert as SortIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import SupplierCard from './SupplierCard';
import SupplierCardSkeleton from './SupplierCardSkeleton';
import {
  suppliersData as mockSuppliersData,
  supplierStatuses,
  supplierCategories,
  supplierRegions,
  supplierTypes,
  sortOptions,
} from '../../../mocks/suppliers/suppliersData';

const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

const Suppliers = ({
  onEnterDashboard,
  onContact,
  onSettings,
  onMore,
  onImport,
  onExport,
  onNewSupplier,
}) => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [dateRange, setDateRange] = useState('Last 30 days');

  // Fetch suppliers from API
  const fetchSuppliers = async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token) {
      // Fallback to mock data if not authenticated
      setSuppliers(mockSuppliersData);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // For supplier role, show themselves as the only supplier
      // For admin role, this would show all suppliers (needs backend endpoint)
      if (user.role === 'supplier') {
        // Build supplier data from user info and dashboard stats
        const statsResponse = await fetch(`${API_URL}/v1/suppliers/${user.id}/dashboard-stats`, {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
        
        const statsData = await statsResponse.json();
        const stats = statsData.data?.stats || {};
        
        const supplierData = {
          id: user.id,
          name: user.name || 'المورد',
          companyName: user.name || 'شركة المورد',
          email: user.email,
          phone: user.phone || 'N/A',
          contactPerson: user.name || 'جهة الاتصال',
          status: 'active',
          supplierType: 'wholesaler',
          category: 'electronics',
          region: 'riyadh',
          rating: stats.rating || 4.5,
          onTimeDelivery: stats.on_time_delivery || 95,
          responseTime: stats.response_time || 2,
          totalOrders: stats.total_orders || 0,
          totalValue: stats.total_revenue || 0,
          products: stats.total_products || 0,
          tags: [],
        };
        
        setSuppliers([supplierData]);
      } else {
        // Fallback to mock data for non-supplier users (or admin view)
        setSuppliers(mockSuppliersData);
      }
      
      setLoading(false);
    } catch {
      setError('فشل في تحميل بيانات الموردين');
      // Fallback to mock data on error
      setSuppliers(mockSuppliersData);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  // Filter and sort suppliers
  const filteredAndSortedSuppliers = useMemo(() => {
    let filtered = [...suppliers];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (supplier) =>
          supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          supplier.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          supplier.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
          supplier.email.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((supplier) => supplier.status === statusFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter((supplier) => supplier.category === categoryFilter);
    }

    // Region filter
    if (regionFilter !== 'all') {
      filtered = filtered.filter((supplier) => supplier.region === regionFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter((supplier) => supplier.supplierType === typeFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'name') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      }
    });

    return filtered;
  }, [suppliers, searchTerm, statusFilter, categoryFilter, regionFilter, typeFilter, sortBy, sortOrder]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setRegionFilter('all');
    setTypeFilter('all');
    setSortBy('name');
    setSortOrder('asc');
  };

  const handleEnterDashboard = (supplier) => {
    if (onEnterDashboard) {
      onEnterDashboard(supplier);
    } else {
      console.log('Enter dashboard for:', supplier.name);
    }
  };

  const handleContact = (supplier) => {
    if (onContact) {
      onContact(supplier);
    } else {
      console.log('Contact:', supplier.name);
    }
  };

  const handleSettings = (supplier) => {
    if (onSettings) {
      onSettings(supplier);
    } else {
      console.log('Settings for:', supplier.name);
    }
  };

  const handleMore = (supplier) => {
    if (onMore) {
      onMore(supplier);
    } else {
      console.log('More options for:', supplier.name);
    }
  };

  const handleImport = () => {
    if (onImport) {
      onImport();
    } else {
      console.log('Import CSV');
    }
  };

  const handleExport = () => {
    if (onExport) {
      onExport();
    } else {
      console.log('Export data');
    }
  };

  const handleNewSupplier = () => {
    if (onNewSupplier) {
      onNewSupplier();
    } else {
      console.log('Add new supplier');
    }
  };

  const hasActiveFilters =
    searchTerm ||
    statusFilter !== 'all' ||
    categoryFilter !== 'all' ||
    regionFilter !== 'all' ||
    typeFilter !== 'all';

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Header */}
      <Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
            borderBottom: '1px solid #e0e0e0',
            py: 2,
            px: 4,
            m: 'auto',
          }}
        >
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
              الموردين
            </Typography>
            <Typography variant="body1" color="text.secondary">
              تصفح وإدارة جميع الموردين في النظام.
            </Typography>
          </Box>
          <Stack direction="row" spacing={2} alignItems="center">
            <Select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              size="medium"
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="Last 7 days">آخر 7 أيام</MenuItem>
              <MenuItem value="Last 30 days">آخر 30 يوم</MenuItem>
              <MenuItem value="Last 90 days">آخر 90 يوم</MenuItem>
              <MenuItem value="Last year">آخر 365 يوم</MenuItem>
            </Select>
            <Button
              variant="outlined"
              startIcon={<ImportIcon />}
              onClick={handleImport}
              size="medium"
            >
              استيراد CSV
            </Button>
            <Button
              variant="outlined"
              startIcon={<ExportIcon />}
              onClick={handleExport}
              size="medium"
            >
              تصدير
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleNewSupplier}
              sx={{ bgcolor: '#2ecc71', '&:hover': { bgcolor: '#27ae60' } }}
              size="medium"
            >
              مورد جديد
            </Button>
          </Stack>
        </Box>

        {/* Search and Filters */}
        <Paper sx={{ p: 2, px: 4, boxShadow: 'none', borderBottom: '1px solid #e0e0e0' }} elevation={0}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                fullWidth
                placeholder="البحث في الموردين، الشركات، جهات الاتصال..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="medium"
                InputProps={{
                  endAdornment: <SearchIcon sx={{ ml: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>الحالة</InputLabel>
                <Select
                  value={statusFilter}
                  label="الحالة"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {supplierStatuses.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>الفئة</InputLabel>
                <Select
                  value={categoryFilter}
                  label="الفئة"
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {supplierCategories.map((category) => (
                    <MenuItem key={category.value} value={category.value}>
                      {category.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>المنطقة</InputLabel>
                <Select
                  value={regionFilter}
                  label="المنطقة"
                  onChange={(e) => setRegionFilter(e.target.value)}
                >
                  {supplierRegions.map((region) => (
                    <MenuItem key={region.value} value={region.value}>
                      {region.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>النوع</InputLabel>
                <Select
                  value={typeFilter}
                  label="النوع"
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  {supplierTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>ترتيب</InputLabel>
                <Select value={sortBy} label="ترتيب" onChange={(e) => setSortBy(e.target.value)}>
                  {sortOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 0.5 }}>
              <IconButton
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                size="medium"
                sx={{ width: '100%' }}
              >
                <SortIcon />
              </IconButton>
            </Grid>
            {hasActiveFilters && (
              <Grid size={{ xs: 12, md: 'auto' }}>
                <Button
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={handleClearFilters}
                  size="medium"
                >
                  إعادة تعيين المرشحات
                </Button>
              </Grid>
            )}
          </Grid>
        </Paper>
      </Box>

      {/* Supplier Cards Grid */}
      <Box
        sx={{
          display: 'flex',
          gap: 3,
          overflow: 'auto',
          maxHeight: '100%',
          bgcolor: 'grey.100',
          p: 3,
          borderRadius: 2,
        }}
      >
        {loading ? (
          // Skeleton Cards (Blank Layout)
          <>
            {[...Array(4)].map((_, index) => (
              <Box key={index} sx={{ minWidth: 320, flexShrink: 0 }}>
                <SupplierCardSkeleton />
              </Box>
            ))}
          </>
        ) : filteredAndSortedSuppliers.length > 0 ? (
          // Full Cards (Full Layout)
          filteredAndSortedSuppliers.map((supplier) => (
            <Box key={supplier.id} sx={{ minWidth: 320, flexShrink: 0 }}>
              <SupplierCard
                supplier={supplier}
                onEnterDashboard={handleEnterDashboard}
                onContact={handleContact}
                onSettings={handleSettings}
                onMore={handleMore}
              />
            </Box>
          ))
        ) : (
          <Box
            sx={{
              width: '100%',
              textAlign: 'center',
              py: 4,
              bgcolor: 'background.paper',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" color="text.secondary" gutterBottom>
              لا يوجد موردين
            </Typography>
            <Typography variant="body2" color="text.secondary">
              حاول ضبط المرشحات أو البحث عنها.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default Suppliers;

