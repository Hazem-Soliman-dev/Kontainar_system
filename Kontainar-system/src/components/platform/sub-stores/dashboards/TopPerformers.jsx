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
} from '@mui/material';
import { useSubStore } from '../../../../context/SubStoreContext.jsx';
import { useTheme } from '@mui/material/styles';
import { Store as StoreIcon } from '@mui/icons-material';

const TopPerformers = () => {
  const theme = useTheme();
  const { selectedStore } = useSubStore();
  // for select
  const [month, setMonth] = React.useState('1');

  const performers = useMemo(() => {
    if (!selectedStore) {
      return [];
    }

    // Generate top performing categories/products for this store
    const category = selectedStore.category || 'إلكترونيات';
    const revenue = selectedStore.monthlyRevenue || 0;
    
    return [
      {
        id: '1',
        name: category,
        post: 'الفئة الرئيسية',
        pname: selectedStore.tags?.join(', ') || category,
        status: selectedStore.rating >= 4.5 ? 'High' : selectedStore.rating >= 4 ? 'Medium' : 'Low',
        budget: (revenue / 1000).toFixed(1),
      },
    ];
  }, [selectedStore]);

  const handleChange = (event) => {
    setMonth(event.target.value);
  };

  return (
    <DashboardCard
      title="أفضل أداء المتجر"
      subtitle="أفضل الفئات"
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
                  المتجر
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  الفئة
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  الأداء
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  الإيرادات
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {performers.map((basic) => (
              <TableRow key={basic.id}>
                <TableCell>
                  <Stack direction="row" spacing={2}>
                    <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}>
                      <StoreIcon />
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
                  <Typography variant="subtitle2">
                    {new Intl.NumberFormat('ar-SA', {
                      style: 'currency',
                      currency: selectedStore?.settings?.currency || 'SAR',
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    }).format(parseFloat(basic.budget) * 1000)}
                  </Typography>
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
