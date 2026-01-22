'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/providers/language-provider';
import { useSystemTokenStore } from '@/lib/store/system-token';

interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  productsCount: number;
  customersCount: number;
}

export default function TraderDashboardPage() {
  const { t } = useLanguage();
  const { storeId } = useSystemTokenStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchStats = async () => {
      if (!storeId) {
        setLoading(false);
        return;
      }
      
      try {
        const response = await fetch(`/api/system/v1/sub-stores/${storeId}/dashboard-stats`);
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
  }, [storeId]);
  
  if (!storeId) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center">
        <h2 className="text-xl font-semibold text-amber-300">
          {t('trader.dashboard.noStore.title')}
        </h2>
        <p className="mt-2 text-slate-400">
          {t('trader.dashboard.noStore.description')}
        </p>
        <a
          href="/trader/store"
          className="mt-4 inline-block rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-500"
        >
          {t('trader.dashboard.noStore.cta')}
        </a>
      </div>
    );
  }
  
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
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
      label: t('trader.dashboard.stats.totalOrders'),
      value: stats?.totalOrders ?? 0,
      icon: '📦',
      color: 'blue',
    },
    {
      label: t('trader.dashboard.stats.pendingOrders'),
      value: stats?.pendingOrders ?? 0,
      icon: '⏳',
      color: 'amber',
    },
    {
      label: t('trader.dashboard.stats.revenue'),
      value: `$${(stats?.totalRevenue ?? 0).toLocaleString()}`,
      icon: '💰',
      color: 'emerald',
    },
    {
      label: t('trader.dashboard.stats.products'),
      value: stats?.productsCount ?? 0,
      icon: '🏷️',
      color: 'purple',
    },
  ];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          {t('trader.dashboard.title')}
        </h1>
        <p className="text-slate-400">{t('trader.dashboard.subtitle')}</p>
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
          href="/trader/orders"
          className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-blue-500/30 hover:bg-slate-800/60"
        >
          <span className="text-2xl">📋</span>
          <div>
            <p className="font-medium text-white">{t('trader.dashboard.quickActions.viewOrders')}</p>
            <p className="text-sm text-slate-400">{t('trader.dashboard.quickActions.viewOrdersDesc')}</p>
          </div>
        </a>
        
        <a
          href="/trader/inventory"
          className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-purple-500/30 hover:bg-slate-800/60"
        >
          <span className="text-2xl">📦</span>
          <div>
            <p className="font-medium text-white">{t('trader.dashboard.quickActions.inventory')}</p>
            <p className="text-sm text-slate-400">{t('trader.dashboard.quickActions.inventoryDesc')}</p>
          </div>
        </a>
        
        <a
          href="/trader/store"
          className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-emerald-500/30 hover:bg-slate-800/60"
        >
          <span className="text-2xl">🏪</span>
          <div>
            <p className="font-medium text-white">{t('trader.dashboard.quickActions.store')}</p>
            <p className="text-sm text-slate-400">{t('trader.dashboard.quickActions.storeDesc')}</p>
          </div>
        </a>
      </div>
    </div>
  );
}
