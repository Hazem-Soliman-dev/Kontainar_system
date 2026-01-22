import React, { useMemo } from 'react';
import DashboardCard from '../../../shared/DashboardCard';
import CustomSelect from '../../../../components/theme-elements/CustomSelect.jsx';
import {
  MenuItem,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  TableContainer,
  Stack,
  CircularProgress,
} from '@mui/material';
import { useSupplier } from '../../../../context/SupplierContext.jsx';

const TopPerformers = () => {
  const { dashboardStats, loading } = useSupplier();
  const [month, setMonth] = React.useState('1');

  const handleChange = (event) => {
    setMonth(event.target.value);
  };

  // Generate performers data from API stats
  const performers = useMemo(() => {
    const recentOrders = dashboardStats?.recent_orders || [];
    
    if (recentOrders.length > 0) {
      // Group by store and calculate performance
      const storeMap = new Map();
      recentOrders.forEach(order => {
        const storeId = order.sub_store_id || order.store_id || 'default';
        const storeName = order.sub_store?.name || order.store_name || `متجر ${storeId}`;
        if (!storeMap.has(storeId)) {
          storeMap.set(storeId, {
            id: storeId,
            name: storeName,
            post: order.sub_store?.code || 'SUB',
            pname: order.category || 'متنوع',
            budget: 0,
            orderCount: 0,
          });
        }
        const store = storeMap.get(storeId);
        store.budget += parseFloat(order.total_amount || order.total || 0) / 1000;
        store.orderCount += 1;
      });

      return Array.from(storeMap.values())
        .map(store => ({
          ...store,
          budget: store.budget.toFixed(1),
          status: store.orderCount >= 5 ? 'High' : store.orderCount >= 2 ? 'Medium' : 'Low',
          imgsrc: null,
        }))
        .slice(0, 5);
    }
    
    // Default data if no orders
    return [
      { id: 1, name: 'لا توجد بيانات', post: '-', pname: '-', status: 'Low', budget: '0', imgsrc: null },
    ];
  }, [dashboardStats]);

  if (loading) {
    return (
      <DashboardCard title="Top Performing Stores" subtitle="Best Sub Stores">
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard
      title="Top Performing Stores"
      subtitle="Best Sub Stores"
      action={
        <CustomSelect
          labelId="month-dd"
          id="month-dd"
          size="small"
          value={month}
          onChange={handleChange}
        >
          <MenuItem value={1}>March 2025</MenuItem>
          <MenuItem value={2}>April 2025</MenuItem>
          <MenuItem value={3}>May 2025</MenuItem>
        </CustomSelect>
      }
    >
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table
          aria-label="simple table"
          sx={{
            minWidth: 650,
            whiteSpace: 'nowrap',
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  Store
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  Category
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  Performance
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  Revenue
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {performers.map((basic) => (
              <TableRow key={basic.id}>
                <TableCell>
                  <Stack direction="row" spacing={2}>
                    <Avatar src={basic.imgsrc} alt={basic.name} sx={{ width: 40, height: 40 }}>
                      {basic.name?.charAt(0) || 'S'}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {basic.name}
                      </Typography>
                      <Typography color="textSecondary" fontSize="12px" variant="subtitle2">
                        {basic.post}
                      </Typography>
                    </Box>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Typography color="textSecondary" variant="subtitle2" fontWeight={400}>
                    {basic.pname}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    sx={{
                      bgcolor:
                        basic.status === 'High'
                          ? (theme) => theme.palette.success.light
                          : basic.status === 'Medium'
                          ? (theme) => theme.palette.warning.light
                          : basic.status === 'Low'
                          ? (theme) => theme.palette.error.light
                          : (theme) => theme.palette.secondary.light,
                      color:
                        basic.status === 'High'
                          ? (theme) => theme.palette.success.main
                          : basic.status === 'Medium'
                          ? (theme) => theme.palette.warning.main
                          : basic.status === 'Low'
                          ? (theme) => theme.palette.error.main
                          : (theme) => theme.palette.secondary.main,
                      borderRadius: '8px',
                    }}
                    size="small"
                    label={basic.status}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">${basic.budget}k</Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </DashboardCard>
  );
};

export default TopPerformers;

