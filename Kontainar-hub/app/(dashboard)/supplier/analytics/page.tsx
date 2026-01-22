'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/providers/language-provider';

interface AnalyticsData {
  period: 'daily' | 'weekly' | 'monthly';
  revenue: { date: string; amount: number }[];
  ordersByStatus: { status: string; count: number }[];
  topProducts: { id: string; name: string; sales: number; revenue: number }[];
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  revenueGrowth: number;
}

export default function SupplierAnalyticsPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  
  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        // Combine multiple API calls for analytics data
        const [statsRes, ordersStatsRes] = await Promise.all([
          fetch('/api/system/v1/suppliers/dashboard-stats'),
          fetch('/api/system/v1/supplier/orders/stats'),
        ]);
        
        const statsData = await statsRes.json();
        const ordersStats = await ordersStatsRes.json();
        
        if (statsData.success) {
          // Construct analytics data from available endpoints
          setData({
            period,
            revenue: [],  // Would need dedicated analytics endpoint
            ordersByStatus: [
              { status: 'pending', count: ordersStats.data?.pending ?? 0 },
              { status: 'processing', count: ordersStats.data?.processing ?? 0 },
              { status: 'completed', count: ordersStats.data?.completed ?? 0 },
            ],
            topProducts: [], // Would need dedicated endpoint
            totalRevenue: statsData.data?.totalRevenue ?? 0,
            totalOrders: statsData.data?.totalOrders ?? 0,
            averageOrderValue: statsData.data?.totalOrders 
              ? (statsData.data?.totalRevenue ?? 0) / statsData.data.totalOrders 
              : 0,
            revenueGrowth: statsData.data?.monthlyGrowth ?? 0,
          });
        } else {
          setError(statsData.message || 'Failed to load analytics');
        }
      } catch (err) {
        setError('Network error');
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAnalytics();
  }, [period]);
  
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
        <p className="text-rose-300">{error}</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('supplier.analytics.title')}</h1>
          <p className="text-slate-400">{t('supplier.analytics.subtitle')}</p>
        </div>
        
        {/* Period Selector */}
        <div className="flex gap-2">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                period === p
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {t(`supplier.analytics.period.${p}`)}
            </button>
          ))}
        </div>
      </div>
      
      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-sm text-slate-400">{t('supplier.analytics.metrics.totalRevenue')}</p>
          <p className="mt-1 text-2xl font-bold text-white">
            ${(data?.totalRevenue ?? 0).toLocaleString()}
          </p>
          {data?.revenueGrowth !== undefined && data.revenueGrowth !== 0 && (
            <p className={`mt-1 text-sm ${data.revenueGrowth > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {data.revenueGrowth > 0 ? '↑' : '↓'} {Math.abs(data.revenueGrowth).toFixed(1)}%
            </p>
          )}
        </div>
        
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-sm text-slate-400">{t('supplier.analytics.metrics.totalOrders')}</p>
          <p className="mt-1 text-2xl font-bold text-white">{data?.totalOrders ?? 0}</p>
        </div>
        
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-sm text-slate-400">{t('supplier.analytics.metrics.avgOrderValue')}</p>
          <p className="mt-1 text-2xl font-bold text-white">
            ${(data?.averageOrderValue ?? 0).toFixed(2)}
          </p>
        </div>
        
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-sm text-emerald-400">{t('supplier.analytics.metrics.growth')}</p>
          <p className="mt-1 text-2xl font-bold text-emerald-300">
            {data?.revenueGrowth !== undefined ? `${data.revenueGrowth > 0 ? '+' : ''}${data.revenueGrowth.toFixed(1)}%` : 'N/A'}
          </p>
        </div>
      </div>
      
      {/* Orders by Status */}
      {data?.ordersByStatus && data.ordersByStatus.length > 0 && (
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
          <h3 className="text-lg font-medium text-white mb-4">
            {t('supplier.analytics.ordersByStatus')}
          </h3>
          <div className="flex flex-wrap gap-4">
            {data.ordersByStatus.map((item) => (
              <div key={item.status} className="flex-1 min-w-[120px]">
                <div className="text-center">
                  <p className="text-3xl font-bold text-white">{item.count}</p>
                  <p className="text-sm text-slate-400 capitalize">{item.status}</p>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-slate-700">
                  <div
                    className={`h-full rounded-full ${
                      item.status === 'completed'
                        ? 'bg-emerald-500'
                        : item.status === 'pending'
                        ? 'bg-amber-500'
                        : 'bg-blue-500'
                    }`}
                    style={{
                      width: `${Math.min(100, (item.count / (data.totalOrders || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Top Products */}
      {data?.topProducts && data.topProducts.length > 0 && (
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
          <h3 className="text-lg font-medium text-white mb-4">
            {t('supplier.analytics.topProducts')}
          </h3>
          <div className="space-y-3">
            {data.topProducts.map((product, idx) => (
              <div key={product.id} className="flex items-center gap-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/20 text-purple-400 font-medium">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <p className="font-medium text-white">{product.name}</p>
                  <p className="text-sm text-slate-400">
                    {product.sales} {t('supplier.analytics.sales')}
                  </p>
                </div>
                <p className="text-lg font-medium text-white">
                  ${product.revenue.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Empty State for Charts */}
      <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 text-center">
        <div className="text-4xl mb-2">📈</div>
        <h3 className="text-lg font-medium text-white">
          {t('supplier.analytics.chartsComingSoon')}
        </h3>
        <p className="text-sm text-slate-400">
          {t('supplier.analytics.chartsDescription')}
        </p>
      </div>
    </div>
  );
}
