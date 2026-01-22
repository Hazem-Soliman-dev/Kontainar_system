import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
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
} from '@mui/material';
import {
  Search as SearchIcon,
  FileUpload as ImportIcon,
  FileDownload as ExportIcon,
  Add as AddIcon,
  SwapVert as SortIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import StoreCard from './StoreCard';
import StoreCardSkeleton from './StoreCardSkeleton';
import {
  storeStatuses,
  storeCategories,
  storeRegions,
  sortOptions,
} from '../../../mocks/sub-stores/supStoresData';

const API_URL =
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

const SupStores = ({
  onEnterDashboard,
  onExternalLink,
  onSettings,
  onChat,
  onMore,
  onImport,
  onExport,
  onNewStore,
}) => {
  const [loading, setLoading] = useState(true);
  const [stores, setStores] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [dateRange, setDateRange] = useState('Last 30 days');

  // Fetch stores from API
  useEffect(() => {
    const fetchStores = async () => {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');

      if (!token) {
        setError('Please login to view stores');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/v1/main-store/sub-stores`, {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (data.data) {
          // Transform API data to match expected format
          const transformedStores = data.data.map((store) => ({
            id: store.id,
            name: store.name,
            name_en: store.name_en,
            domain: `${store.code}.kontainar.com`,
            status: store.status,
            ownerName: store.trader?.name || 'غير معين',
            ownerEmail: store.trader?.email || '',
            code: store.code,
            description: store.description,
            hub_trader_id: store.hub_trader_id,
            assignment_status: store.assignment_status,
            assigned_at: store.assigned_at,
            tags: [],
            category: 'عام',
            region: 'الرياض',
            gmv: 0,
            orders: 0,
            rating: null,
            onTimePercentage: null,
            settings: store.settings || {},
          }));
          setStores(transformedStores);
        }
      } catch (err) {
        setError(err.message || 'Failed to load stores');
      } finally {
        setLoading(false);
      }
    };

    fetchStores();
  }, []);

  // Filter and sort stores
  const filteredAndSortedStores = useMemo(() => {
    let filtered = [...stores];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (store) =>
          store.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.domain?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.ownerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.ownerEmail?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((store) => store.status === statusFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter((store) => store.category === categoryFilter);
    }

    // Region filter
    if (regionFilter !== 'all') {
      filtered = filtered.filter((store) => store.region === regionFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue = a[sortBy] || '';
      let bValue = b[sortBy] || '';

      if (sortBy === 'name') {
        aValue = (aValue || '').toLowerCase();
        bValue = (bValue || '').toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      }
    });

    return filtered;
  }, [stores, searchTerm, statusFilter, categoryFilter, regionFilter, sortBy, sortOrder]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setRegionFilter('all');
    setSortBy('name');
    setSortOrder('asc');
  };

  const handleEnterDashboard = (store) => {
    if (onEnterDashboard) {
      onEnterDashboard(store);
    }
  };

  const handleExternalLink = (store) => {
    if (onExternalLink) {
      onExternalLink(store);
    } else {
      window.open(`https://${store.domain}`, '_blank');
    }
  };

  const handleSettings = (store) => {
    if (onSettings) {
      onSettings(store);
    }
  };

  const handleChat = (store) => {
    if (onChat) {
      onChat(store);
    }
  };

  const handleMore = (store) => {
    if (onMore) {
      onMore(store);
    }
  };

  const handleImport = () => {
    if (onImport) {
      onImport();
    }
  };

  const handleExport = () => {
    if (onExport) {
      onExport();
    }
  };

  const handleNewStore = () => {
    if (onNewStore) {
      onNewStore();
    }
  };

  const hasActiveFilters =
    searchTerm || statusFilter !== 'all' || categoryFilter !== 'all' || regionFilter !== 'all';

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
              المتاجر الفرعية
            </Typography>
            <Typography variant="body1" color="text.secondary">
              تصفح وإدارة جميع المتاجر الفرعية في السوق.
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
              onClick={handleNewStore}
              sx={{ bgcolor: '#763EBD', '&:hover': { bgcolor: '#6E35B7' } }}
              size="medium"
            >
              متجر جديد
            </Button>
          </Stack>
        </Box>

        {/* Search and Filters */}
        <Paper
          sx={{ p: 2, px: 4, boxShadow: 'none', borderBottom: '1px solid #e0e0e0' }}
          elevation={0}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                placeholder="البحث في المتاجر، النطاقات الفرعية، الملاك..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="medium"
                InputProps={{
                  endAdornment: <SearchIcon sx={{ ml: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>الحالة</InputLabel>
                <Select
                  value={statusFilter}
                  label="الحالة"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {storeStatuses.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>الفئة</InputLabel>
                <Select
                  value={categoryFilter}
                  label="الفئة"
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {storeCategories.map((category) => (
                    <MenuItem key={category.value} value={category.value}>
                      {category.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>المنطقة</InputLabel>
                <Select
                  value={regionFilter}
                  label="المنطقة"
                  onChange={(e) => setRegionFilter(e.target.value)}
                >
                  {storeRegions.map((region) => (
                    <MenuItem key={region.value} value={region.value}>
                      {region.label}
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

      {/* Error Message */}
      {error && (
        <Box sx={{ p: 3 }}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}

      {/* Store Cards Grid */}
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
                <StoreCardSkeleton />
              </Box>
            ))}
          </>
        ) : filteredAndSortedStores.length > 0 ? (
          // Full Cards (Full Layout)
          filteredAndSortedStores.map((store) => (
            <Box key={store.id} sx={{ minWidth: 320, flexShrink: 0 }}>
              <StoreCard
                store={store}
                onEnterDashboard={handleEnterDashboard}
                onExternalLink={handleExternalLink}
                onSettings={handleSettings}
                onChat={handleChat}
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
              لا يوجد متاجر فرعية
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

SupStores.propTypes = {
  onEnterDashboard: PropTypes.func,
  onExternalLink: PropTypes.func,
  onSettings: PropTypes.func,
  onChat: PropTypes.func,
  onMore: PropTypes.func,
  onImport: PropTypes.func,
  onExport: PropTypes.func,
  onNewStore: PropTypes.func,
};

export default SupStores;
