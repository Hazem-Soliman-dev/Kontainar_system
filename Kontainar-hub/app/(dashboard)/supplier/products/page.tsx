'use client';

import { useEffect, useState, useCallback } from 'react';
import { useLanguage } from '@/components/providers/language-provider';

interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  status: 'active' | 'inactive' | 'draft';
  description?: string;
  category?: string;
  image_url?: string;
  created_at: string;
}

interface PaginatedProducts {
  data: Product[];
  current_page: number;
  last_page: number;
  total: number;
}

export default function SupplierProductsPage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<PaginatedProducts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/system/v1/supplier/products?page=${page}`);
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
  }, [page]);
  
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);
  
  const handleDeleteProduct = async (productId: string) => {
    if (!confirm(t('supplier.products.deleteConfirm'))) return;
    
    try {
      const response = await fetch(`/api/system/v1/supplier/products/${productId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      
      if (data.success) {
        fetchProducts();
      } else {
        alert(data.message || 'Failed to delete product');
      }
    } catch (err) {
      console.error('Failed to delete product:', err);
      alert('Network error');
    }
  };
  
  const filteredProducts = products?.data?.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  if (loading && !products) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
      </div>
    );
  }
  
  if (error && !products) {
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
          <h1 className="text-2xl font-bold text-white">{t('supplier.products.title')}</h1>
          <p className="text-slate-400">
            {products?.total ?? 0} {t('supplier.products.products')}
          </p>
        </div>
        
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-500"
        >
          + {t('supplier.products.addProduct')}
        </button>
      </div>
      
      {/* Search */}
      <input
        type="text"
        placeholder={t('supplier.products.search')}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-white placeholder-slate-400 focus:border-purple-500 focus:outline-none"
      />
      
      {/* Products Grid */}
      {filteredProducts && filteredProducts.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="group rounded-xl border border-slate-700 bg-slate-800/50 overflow-hidden transition hover:border-purple-500/30"
            >
              {/* Image */}
              <div className="relative aspect-square bg-slate-900">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl text-slate-600">
                    📦
                  </div>
                )}
                
                {/* Status Badge */}
                <span
                  className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs font-medium ${
                    product.status === 'active'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : product.status === 'draft'
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-slate-500/20 text-slate-400'
                  }`}
                >
                  {t(`supplier.products.status.${product.status}`)}
                </span>
              </div>
              
              {/* Content */}
              <div className="p-4">
                <h3 className="font-medium text-white truncate">{product.name}</h3>
                <p className="text-sm text-slate-400 font-mono">{product.sku}</p>
                
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-bold text-white">${product.price.toLocaleString()}</p>
                  <p className={`text-sm ${product.stock > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {product.stock} {t('supplier.products.inStock')}
                  </p>
                </div>
                
                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <a
                    href={`/supplier/products/${product.id}`}
                    className="flex-1 rounded-lg bg-slate-700 px-3 py-1.5 text-center text-sm text-white transition hover:bg-slate-600"
                  >
                    {t('supplier.products.edit')}
                  </a>
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-sm text-rose-400 transition hover:bg-rose-500/30"
                  >
                    {t('supplier.products.delete')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-6 text-center">
          <p className="text-slate-400">{t('supplier.products.noProducts')}</p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="mt-4 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-500"
          >
            {t('supplier.products.addFirstProduct')}
          </button>
        </div>
      )}
      
      {/* Pagination */}
      {products && products.last_page > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-slate-400 transition hover:bg-slate-700 disabled:opacity-50"
          >
            {t('common.previous')}
          </button>
          <span className="text-sm text-slate-400">
            {page} / {products.last_page}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(products.last_page, p + 1))}
            disabled={page === products.last_page}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-slate-400 transition hover:bg-slate-700 disabled:opacity-50"
          >
            {t('common.next')}
          </button>
        </div>
      )}
      
      {/* Add Product Modal - Simplified for now */}
      {isAddModalOpen && (
        <ProductFormModal
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => {
            setIsAddModalOpen(false);
            fetchProducts();
          }}
        />
      )}
    </div>
  );
}

// Simple product form modal
function ProductFormModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    stock: '',
    description: '',
  });
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await fetch('/api/system/v1/supplier/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          stock: parseInt(formData.stock, 10),
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        onSuccess();
      } else {
        alert(data.message || 'Failed to create product');
      }
    } catch (err) {
      console.error('Failed to create product:', err);
      alert('Network error');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">{t('supplier.products.addProduct')}</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">{t('supplier.products.form.name')}</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white focus:border-purple-500 focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-1">{t('supplier.products.form.sku')}</label>
            <input
              type="text"
              required
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white focus:border-purple-500 focus:outline-none"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">{t('supplier.products.form.price')}</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">{t('supplier.products.form.stock')}</label>
              <input
                type="number"
                required
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm text-slate-400 mb-1">{t('supplier.products.form.description')}</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white focus:border-purple-500 focus:outline-none"
            />
          </div>
          
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-700 px-4 py-2 text-slate-400 transition hover:bg-slate-800"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-purple-600 px-4 py-2 font-medium text-white transition hover:bg-purple-500 disabled:opacity-50"
            >
              {loading ? t('common.loading') : t('supplier.products.create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
