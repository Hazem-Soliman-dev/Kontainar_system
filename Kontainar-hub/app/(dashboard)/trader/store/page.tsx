'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/providers/language-provider';
import { useSystemTokenStore } from '@/lib/store/system-token';

interface Store {
  id: string;
  name: string;
  code: string;
  status: string;
  description?: string;
  address?: string;
  phone?: string;
}

interface StoreData {
  assigned: Store | null;
  pending: Store | null;
  available: Store[];
}

export default function TraderStorePage() {
  const { t } = useLanguage();
  const { storeId, setStoreId } = useSystemTokenStore();
  const [data, setData] = useState<StoreData>({ assigned: null, pending: null, available: [] });
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  useEffect(() => {
    fetchStoreData();
  }, []);
  
  const fetchStoreData = async () => {
    try {
      // Fetch my store
      const myStoreRes = await fetch('/api/system/v1/sub-stores/my-store');
      const myStoreData = await myStoreRes.json();
      
      let assigned: Store | null = null;
      let pending: Store | null = null;
      
      if (myStoreData.success) {
        assigned = myStoreData.data;
        pending = myStoreData.pending;
        
        if (assigned?.id && assigned.id !== storeId) {
          setStoreId(assigned.id);
        }
      }
      
      // Fetch available stores if not assigned
      let available: Store[] = [];
      if (!assigned && !pending) {
        const availableRes = await fetch('/api/system/v1/sub-stores/available-stores');
        const availableData = await availableRes.json();
        if (availableData.success) {
          available = availableData.data || [];
        }
      }
      
      setData({ assigned, pending, available });
    } catch (err) {
      setError('Failed to load store data');
      console.error('Failed to fetch store data:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const requestStore = async (storeIdToRequest: string) => {
    setRequesting(true);
    setError(null);
    setSuccessMessage(null);
    
    try {
      const response = await fetch('/api/system/v1/sub-stores/request-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ store_id: storeIdToRequest }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setSuccessMessage(t('trader.store.requestSuccess'));
        fetchStoreData();
      } else {
        setError(result.message || 'Failed to request store');
      }
    } catch (err) {
      setError('Network error');
      console.error('Failed to request store:', err);
    } finally {
      setRequesting(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t('trader.store.title')}</h1>
        <p className="text-slate-400">{t('trader.store.subtitle')}</p>
      </div>
      
      {/* Messages */}
      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
          {error}
        </div>
      )}
      
      {successMessage && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">
          {successMessage}
        </div>
      )}
      
      {/* Assigned Store */}
      {data.assigned && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold text-emerald-300">
                {t('trader.store.assigned.title')}
              </h2>
              <p className="text-slate-400">{t('trader.store.assigned.description')}</p>
            </div>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm text-emerald-400">
              {t('trader.store.status.active')}
            </span>
          </div>
          
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-400">{t('trader.store.fields.name')}</p>
              <p className="text-lg font-medium text-white">{data.assigned.name}</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">{t('trader.store.fields.code')}</p>
              <p className="text-lg font-medium text-white">{data.assigned.code}</p>
            </div>
            {data.assigned.address && (
              <div className="sm:col-span-2">
                <p className="text-sm text-slate-400">{t('trader.store.fields.address')}</p>
                <p className="text-white">{data.assigned.address}</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Pending Request */}
      {data.pending && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold text-amber-300">
                {t('trader.store.pending.title')}
              </h2>
              <p className="text-slate-400">{t('trader.store.pending.description')}</p>
            </div>
            <span className="rounded-full bg-amber-500/20 px-3 py-1 text-sm text-amber-400">
              {t('trader.store.status.pending')}
            </span>
          </div>
          
          <div className="mt-4">
            <p className="text-sm text-slate-400">{t('trader.store.fields.name')}</p>
            <p className="text-lg font-medium text-white">{data.pending.name}</p>
          </div>
        </div>
      )}
      
      {/* Available Stores */}
      {!data.assigned && !data.pending && data.available.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">
            {t('trader.store.available.title')}
          </h2>
          <p className="text-slate-400">{t('trader.store.available.description')}</p>
          
          <div className="grid gap-4 md:grid-cols-2">
            {data.available.map((store) => (
              <div
                key={store.id}
                className="rounded-xl border border-slate-700 bg-slate-800/50 p-4 transition hover:border-blue-500/30"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-white">{store.name}</h3>
                    <p className="text-sm text-slate-400">{store.code}</p>
                    {store.description && (
                      <p className="mt-2 text-sm text-slate-400">{store.description}</p>
                    )}
                  </div>
                </div>
                
                <button
                  onClick={() => requestStore(store.id)}
                  disabled={requesting}
                  className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {requesting ? t('common.loading') : t('trader.store.requestButton')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* No Stores Available */}
      {!data.assigned && !data.pending && data.available.length === 0 && (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-6 text-center">
          <p className="text-slate-400">{t('trader.store.noStores')}</p>
        </div>
      )}
    </div>
  );
}
