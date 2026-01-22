'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/providers/language-provider';

interface OrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  items: OrderItem[];
  customer_name?: string;
  shipping_address?: string;
  created_at: string;
}

interface PaginatedOrders {
  data: Order[];
  current_page: number;
  last_page: number;
  total: number;
}

interface OrderStats {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  totalRevenue: number;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-500/20 text-amber-400',
  processing: 'bg-blue-500/20 text-blue-400',
  shipped: 'bg-purple-500/20 text-purple-400',
  delivered: 'bg-emerald-500/20 text-emerald-400',
  cancelled: 'bg-rose-500/20 text-rose-400',
};

export default function SupplierOrdersPage() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<PaginatedOrders | null>(null);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch orders
        const ordersUrl = `/api/system/v1/supplier/orders?page=${page}${statusFilter !== 'all' ? `&status=${statusFilter}` : ''}`;
        const ordersRes = await fetch(ordersUrl);
        const ordersData = await ordersRes.json();
        
        if (ordersData.success) {
          setOrders(ordersData.data);
        } else {
          setError(ordersData.message || 'Failed to load orders');
        }
        
        // Fetch stats
        const statsRes = await fetch('/api/system/v1/supplier/orders/stats');
        const statsData = await statsRes.json();
        if (statsData.success) {
          setStats(statsData.data);
        }
      } catch (err) {
        setError('Network error');
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [page, statusFilter]);
  
  if (loading && !orders) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
      </div>
    );
  }
  
  if (error && !orders) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
        <p className="text-rose-300">{error}</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t('supplier.orders.title')}</h1>
        <p className="text-slate-400">{t('supplier.orders.subtitle')}</p>
      </div>
      
      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-sm text-slate-400">{t('supplier.orders.stats.total')}</p>
            <p className="mt-1 text-2xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
            <p className="text-sm text-amber-400">{t('supplier.orders.stats.pending')}</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{stats.pending}</p>
          </div>
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
            <p className="text-sm text-blue-400">{t('supplier.orders.stats.processing')}</p>
            <p className="mt-1 text-2xl font-bold text-blue-300">{stats.processing}</p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-sm text-emerald-400">{t('supplier.orders.stats.revenue')}</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">
              ${(stats.totalRevenue ?? 0).toLocaleString()}
            </p>
          </div>
        </div>
      )}
      
      {/* Filter */}
      <div className="flex gap-2">
        {['all', 'pending', 'processing', 'shipped', 'delivered'].map((status) => (
          <button
            key={status}
            onClick={() => {
              setStatusFilter(status);
              setPage(1);
            }}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              statusFilter === status
                ? 'bg-purple-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {t(`supplier.orders.filter.${status}`)}
          </button>
        ))}
      </div>
      
      {/* Orders List */}
      {orders?.data && orders.data.length > 0 ? (
        <div className="space-y-4">
          {orders.data.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-slate-700 bg-slate-800/50 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-white">#{order.order_number}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_COLORS[order.status] || 'bg-slate-500/20 text-slate-400'
                      }`}
                    >
                      {t(`supplier.orders.status.${order.status}`)}
                    </span>
                  </div>
                  
                  {order.customer_name && (
                    <p className="mt-1 text-sm text-slate-400">{order.customer_name}</p>
                  )}
                </div>
                
                <div className="text-right">
                  <p className="text-lg font-medium text-white">
                    ${order.total.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              {/* Order Items */}
              <div className="mt-4 border-t border-slate-700 pt-3">
                <p className="text-xs text-slate-500 mb-2">
                  {t('supplier.orders.yourProducts')}:
                </p>
                <div className="space-y-2">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-slate-300">{item.product_name}</span>
                      <span className="text-slate-400">
                        {item.quantity} × ${item.price.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          
          {/* Pagination */}
          {orders.last_page > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-slate-400 transition hover:bg-slate-700 disabled:opacity-50"
              >
                {t('common.previous')}
              </button>
              <span className="text-sm text-slate-400">
                {page} / {orders.last_page}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(orders.last_page, p + 1))}
                disabled={page === orders.last_page}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-slate-400 transition hover:bg-slate-700 disabled:opacity-50"
              >
                {t('common.next')}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-6 text-center">
          <p className="text-slate-400">{t('supplier.orders.noOrders')}</p>
        </div>
      )}
    </div>
  );
}
