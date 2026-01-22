'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/providers/language-provider';
import { useSystemTokenStore } from '@/lib/store/system-token';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  items_count: number;
  customer_name?: string;
  customer_email?: string;
  shipping_address?: string;
  created_at: string;
}

interface PaginatedOrders {
  data: Order[];
  current_page: number;
  last_page: number;
  total: number;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-500/20 text-amber-400',
  processing: 'bg-blue-500/20 text-blue-400',
  shipped: 'bg-purple-500/20 text-purple-400',
  delivered: 'bg-emerald-500/20 text-emerald-400',
  cancelled: 'bg-rose-500/20 text-rose-400',
};

export default function TraderOrdersPage() {
  const { t } = useLanguage();
  const { storeId } = useSystemTokenStore();
  const [orders, setOrders] = useState<PaginatedOrders | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  
  useEffect(() => {
    if (!storeId) {
      setLoading(false);
      return;
    }
    
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/system/v1/sub-stores/${storeId}/orders?page=${page}`);
        const data = await response.json();
        
        if (data.success) {
          setOrders(data.data);
        } else {
          setError(data.message || 'Failed to load orders');
        }
      } catch (err) {
        setError('Network error');
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrders();
  }, [storeId, page]);
  
  if (!storeId) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center">
        <h2 className="text-xl font-semibold text-amber-300">
          {t('trader.orders.noStore.title')}
        </h2>
        <p className="mt-2 text-slate-400">{t('trader.orders.noStore.description')}</p>
        <a
          href="/trader/store"
          className="mt-4 inline-block rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-500"
        >
          {t('trader.orders.noStore.cta')}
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
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('trader.orders.title')}</h1>
          <p className="text-slate-400">
            {t('trader.orders.subtitle', { count: orders?.total ?? 0 })}
          </p>
        </div>
      </div>
      
      {/* Orders List */}
      {orders?.data && orders.data.length > 0 ? (
        <div className="space-y-4">
          {orders.data.map((order) => (
            <div
              key={order.id}
              className="rounded-xl border border-slate-700 bg-slate-800/50 p-4 transition hover:border-blue-500/30"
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
                      {t(`trader.orders.status.${order.status}`)}
                    </span>
                  </div>
                  
                  {order.customer_name && (
                    <p className="mt-1 text-sm text-slate-400">
                      {order.customer_name}
                      {order.customer_email && ` • ${order.customer_email}`}
                    </p>
                  )}
                </div>
                
                <div className="text-right">
                  <p className="text-lg font-medium text-white">
                    ${order.total.toLocaleString()}
                  </p>
                  <p className="text-sm text-slate-400">
                    {order.items_count} {t('trader.orders.items')}
                  </p>
                </div>
              </div>
              
              <div className="mt-3 flex items-center justify-between border-t border-slate-700 pt-3">
                <p className="text-xs text-slate-500">
                  {new Date(order.created_at).toLocaleDateString()}
                </p>
                <a
                  href={`/trader/orders/${order.id}`}
                  className="text-sm text-blue-400 hover:text-blue-300"
                >
                  {t('trader.orders.viewDetails')} →
                </a>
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
          <p className="text-slate-400">{t('trader.orders.noOrders')}</p>
        </div>
      )}
    </div>
  );
}
