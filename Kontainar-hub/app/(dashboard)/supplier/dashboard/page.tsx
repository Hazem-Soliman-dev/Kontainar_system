'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/providers/language-provider';

interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  monthlyRevenue: number;
}

export default function SupplierDashboardPage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/system/v1/suppliers/dashboard-stats');
        const data = await response.json();
        
        if (data.success) {
          setStats(data.data);
        } else {
          setError(data.message || 'Failed to load stats');
        }
      } catch (err) {
        setError('Network error');
        console.error('Failed to fetch dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);
  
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
  
  const statCards = [
    {
      label: t('supplier.dashboard.stats.totalProducts'),
      value: stats?.totalProducts ?? 0,
      icon: '📦',
      color: 'purple',
    },
    {
      label: t('supplier.dashboard.stats.activeProducts'),
      value: stats?.activeProducts ?? 0,
      icon: '✅',
      color: 'emerald',
    },
    {
      label: t('supplier.dashboard.stats.totalOrders'),
      value: stats?.totalOrders ?? 0,
      icon: '🛒',
      color: 'blue',
    },
    {
      label: t('supplier.dashboard.stats.revenue'),
      value: `$${(stats?.totalRevenue ?? 0).toLocaleString()}`,
      icon: '💰',
      color: 'amber',
    },
  ];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          {t('supplier.dashboard.title')}
        </h1>
        <p className="text-slate-400">{t('supplier.dashboard.subtitle')}</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-${stat.color}-500/30`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold text-white">{stat.value}</p>
              </div>
              <span className="text-2xl">{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>
      
      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <a
          href="/supplier/products"
          className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-purple-500/30 hover:bg-slate-800/60"
        >
          <span className="text-2xl">📦</span>
          <div>
            <p className="font-medium text-white">{t('supplier.dashboard.quickActions.manageProducts')}</p>
            <p className="text-sm text-slate-400">{t('supplier.dashboard.quickActions.manageProductsDesc')}</p>
          </div>
        </a>
        
        <a
          href="/supplier/orders"
          className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-blue-500/30 hover:bg-slate-800/60"
        >
          <span className="text-2xl">🛒</span>
          <div>
            <p className="font-medium text-white">{t('supplier.dashboard.quickActions.viewOrders')}</p>
            <p className="text-sm text-slate-400">{t('supplier.dashboard.quickActions.viewOrdersDesc')}</p>
          </div>
        </a>
        
        <a
          href="/supplier/analytics"
          className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-emerald-500/30 hover:bg-slate-800/60"
        >
          <span className="text-2xl">📈</span>
          <div>
            <p className="font-medium text-white">{t('supplier.dashboard.quickActions.analytics')}</p>
            <p className="text-sm text-slate-400">{t('supplier.dashboard.quickActions.analyticsDesc')}</p>
          </div>
        </a>
      </div>
      
      {/* Pending Orders Alert */}
      {stats?.pendingOrders && stats.pendingOrders > 0 && (
        <div className="flex items-center gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <span className="text-2xl">⏳</span>
          <div className="flex-1">
            <p className="font-medium text-amber-300">
              {t('supplier.dashboard.pendingOrdersAlert.title', { count: stats.pendingOrders })}
            </p>
            <p className="text-sm text-slate-400">
              {t('supplier.dashboard.pendingOrdersAlert.description')}
            </p>
          </div>
          <a
            href="/supplier/orders?status=pending"
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-amber-500"
          >
            {t('supplier.dashboard.pendingOrdersAlert.cta')}
          </a>
        </div>
      )}
    </div>
  );
}
