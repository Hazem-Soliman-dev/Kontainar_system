/**
 * Main Store API Service
 * Centralized API calls for main store operations
 */

const API_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

// Helper function for authenticated API calls
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('auth_token');

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // Handle 404 errors gracefully (endpoint might not exist)
  if (response.status === 404) {
    const error = new Error('Endpoint not found');
    error.status = 404;
    error.silent = true; // Flag to indicate this is a silent error
    throw error;
  }

  // Only try to parse JSON if response is ok or has content
  let data;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.message || `API request failed with status ${response.status}`);
  }

  return data;
};

// ==================== Dashboard & Analytics ====================

export const getDashboardStats = async () => {
  return fetchWithAuth(`${API_URL}/v1/main-store/dashboard/stats`);
};

export const getRevenueAnalytics = async (period = 'yearly') => {
  return fetchWithAuth(`${API_URL}/v1/main-store/dashboard/revenue?period=${period}`);
};

// ==================== Products Management (Main Store Catalog) ====================

export const getProducts = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return fetchWithAuth(`${API_URL}/v1/main-store/products?${queryString}`);
};

export const getProduct = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/products/${id}`);
};

export const createProduct = async (data) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/products`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const updateProduct = async (id, data) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
};

export const deleteProduct = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/products/${id}`, {
    method: 'DELETE',
  });
};

// ==================== Categories Management ====================

export const getCategories = async () => {
  return fetchWithAuth(`${API_URL}/v1/main-store/categories`);
};

export const createCategory = async (data) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/categories`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const updateCategory = async (id, data) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
};

export const deleteCategory = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/categories/${id}`, {
    method: 'DELETE',
  });
};

// ==================== Store Orders (Direct Customers) ====================

export const getStoreOrders = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return fetchWithAuth(`${API_URL}/v1/main-store/orders?${queryString}`);
};

export const getStoreOrder = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/orders/${id}`);
};

export const updateStoreOrderStatus = async (id, status) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
};

// ==================== Customers Management ====================

export const getCustomers = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return fetchWithAuth(`${API_URL}/v1/main-store/customers?${queryString}`);
};

export const getCustomer = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/customers/${id}`);
};

// ==================== Sub-Stores Management ====================

export const getSubStores = async () => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores`);
};

export const getSubStore = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${id}`);
};

export const createSubStore = async (data) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const updateSubStore = async (id, data) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
};

export const deleteSubStore = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${id}`, {
    method: 'DELETE',
  });
};

export const approveSubStore = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${id}/approve`, {
    method: 'POST',
  });
};

export const rejectSubStore = async (id) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${id}/reject`, {
    method: 'POST',
  });
};

// ==================== Sub-Store Orders (Monitoring) ====================

export const getAllSubStoreOrders = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return fetchWithAuth(`${API_URL}/v1/main-store/management/substores/orders?${queryString}`);
};

// ==================== Product Publishing (System -> Sub-Stores) ====================

// Get products from the System (Global Catalog) available for publishing
export const getSystemProducts = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return fetchWithAuth(`${API_URL}/v1/main-store/publishing/system-products?${queryString}`);
};

// Publish a product to specific sub-stores
export const publishProductToStores = async (productId, storeIds) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/publishing/publish`, {
    method: 'POST',
    body: JSON.stringify({
      product_id: productId,
      store_ids: storeIds,
    }),
  });
};

export const getPublishedProducts = async () => {
  return fetchWithAuth(`${API_URL}/v1/main-store/publishing/published`);
};

export default {
  // Dashboard
  getDashboardStats,
  getRevenueAnalytics,
  // Products
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  // Categories
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  // Store Orders
  getStoreOrders,
  getStoreOrder,
  updateStoreOrderStatus,
  // Customers
  getCustomers,
  getCustomer,
  // Sub-Stores
  getSubStores,
  getSubStore,
  createSubStore,
  updateSubStore,
  deleteSubStore,
  approveSubStore,
  rejectSubStore,
  getAllSubStoreOrders,
  // Publishing
  getSystemProducts,
  publishProductToStores,
  getPublishedProducts,
};
