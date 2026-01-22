
import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableFooter, Stack } from '@mui/material';
import { IconDownload, IconFilter } from '@tabler/icons-react';
import ParentCard from '../../../../components/shared/ParentCard';
import Breadcrumb from '../../../../layouts/system/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../../../components/container/PageContainer';
import { apiRequest } from '../../../../api/system/finance';

const TrialBalance = () => {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState([]);
    const [totals, setTotals] = useState({ total_debit: 0, total_credit: 0 });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await apiRequest('/v1/system/finance/reports/trial-balance');
            if (response.success) {
                setData(response.data);
                setTotals(response.totals);
            }
        } catch (error) {
            console.error('Failed to fetch trial balance:', error);
        } finally {
            setLoading(false);
        }
    };

    const BCrumb = [
        { to: '/system/finance', title: 'الدفاتر والسجلات' },
        { title: 'ميزان المراجعة' },
    ];

    return (
        <PageContainer title="ميزان المراجعة" description="عرض أرصدة جميع الحسابات">
            <Breadcrumb title="ميزان المراجعة" items={BCrumb} />
            <ParentCard title="تقرير ميزان المراجعة">
                <Stack direction="row" spacing={2} sx={{ mb: 2 }} alignItems="center" justifyContent="space-between">
                    <Typography variant="body1">
                        يظهر هذا التقرير الأرصدة الافتتاحية والحركة للفترة المحددة.
                    </Typography>
                    <Button variant="outlined" startIcon={<IconDownload />} color="primary">
                        تصدير
                    </Button>
                </Stack>

                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>رقم الحساب</TableCell>
                                <TableCell>اسم الحساب</TableCell>
                                <TableCell>النوع</TableCell>
                                <TableCell align="right">مدين</TableCell>
                                <TableCell align="right">دائن</TableCell>
                                <TableCell align="right">الرصيد</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">جاري التحميل...</TableCell>
                                </TableRow>
                            ) : data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">لا توجد بيانات</TableCell>
                                </TableRow>
                            ) : (
                                data.map((row) => (
                                    <TableRow key={row.id} hover>
                                        <TableCell>{row.code}</TableCell>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell>{row.type}</TableCell>
                                        <TableCell align="right">{row.debit?.toLocaleString()}</TableCell>
                                        <TableCell align="right">{row.credit?.toLocaleString()}</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                            {row.balance?.toLocaleString()}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                        {!loading && data.length > 0 && (
                            <TableFooter>
                                <TableRow>
                                    <TableCell colSpan={3} sx={{ fontWeight: 'bold' }}>الإجمالي</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>{totals.total_debit?.toLocaleString()}</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>{totals.total_credit?.toLocaleString()}</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>{totals.total_balance?.toLocaleString()}</TableCell>
                                </TableRow>
                            </TableFooter>
                        )}
                    </Table>
                </TableContainer>
            </ParentCard>
        </PageContainer>
    );
};

export default TrialBalance;
