'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/providers/language-provider';
import { useSystemTokenStore } from '@/lib/store/system-token';

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  status: string;
  category?: string;
  image_url?: string;
}

interface PaginatedProducts {
  data: Product[];
  current_page: number;
  last_page: number;
  total: number;
}

export default function TraderInventoryPage() {
  const { t } = useLanguage();
  const { storeId } = useSystemTokenStore();
  const [products, setProducts] = useState<PaginatedProducts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    if (!storeId) {
      setLoading(false);
      return;
    }
    
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/system/v1/sub-stores/${storeId}/products`);
        const data = await response.json();
        
        if (data.success) {
          setProducts(data.data);
        } else {
          setError(data.message || 'Failed to load products');
        }
      } catch (err) {
        setError('Network error');
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProducts();
  }, [storeId]);
  
  const filteredProducts = products?.data?.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  if (!storeId) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-center">
        <h2 className="text-xl font-semibold text-amber-300">
          {t('trader.inventory.noStore.title')}
        </h2>
        <p className="mt-2 text-slate-400">{t('trader.inventory.noStore.description')}</p>
        <a
          href="/trader/store"
          className="mt-4 inline-block rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-500"
        >
          {t('trader.inventory.noStore.cta')}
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('trader.inventory.title')}</h1>
          <p className="text-slate-400">
            {t('trader.inventory.subtitle', { count: products?.total ?? 0 })} 
          </p>
        </div>
        
        {/* Search */}
        <input
          type="text"
          placeholder={t('trader.inventory.search')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none"
        />
      </div>
      
      {/* Products Table */}
      {filteredProducts && filteredProducts.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-800/50">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700 text-left">
                <th className="px-4 py-3 text-sm font-medium text-slate-400">
                  {t('trader.inventory.columns.product')}
                </th>
                <th className="px-4 py-3 text-sm font-medium text-slate-400">
                  {t('trader.inventory.columns.sku')}
                </th>
                <th className="px-4 py-3 text-sm font-medium text-slate-400">
                  {t('trader.inventory.columns.price')}
                </th>
                <th className="px-4 py-3 text-sm font-medium text-slate-400">
                  {t('trader.inventory.columns.stock')}
                </th>
                <th className="px-4 py-3 text-sm font-medium text-slate-400">
                  {t('trader.inventory.columns.status')}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-slate-700/50 transition hover:bg-slate-700/30"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-700 text-lg">
                          📦
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-white">{product.name}</p>
                        {product.category && (
                          <p className="text-xs text-slate-400">{product.category}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-slate-400">
                    {product.sku}
                  </td>
                  <td className="px-4 py-3 text-white">
                    ${product.price.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`${
                        product.stock > 10
                          ? 'text-emerald-400'
                          : product.stock > 0
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        product.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-500/20 text-slate-400'
                      }`}
                    >
                      {t(`trader.inventory.status.${product.status}`)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-6 text-center">
          <p className="text-slate-400">{t('trader.inventory.noProducts')}</p>
        </div>
      )}
    </div>
  );
}
