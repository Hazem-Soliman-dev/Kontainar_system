/**
 * Sub-Store API Service
 * Centralized API calls for sub-store (trader) operations
 */

const API_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

// Helper function for authenticated API calls
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('auth_token');
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  
  return data;
};

/**
 * Dashboard & Statistics
 */
export const getDashboardStats = async (storeId) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/dashboard-stats`);
};

/**
 * Store Info
 */
export const getStoreInfo = async (storeId) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${storeId}`);
};

export const getMyStore = async () => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/my-store`);
};

/**
 * Products API (Published products from main store)
 */
export const getProducts = async (storeId) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/products`);
};

export const getPublishedProducts = async (storeId) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/products/published`);
};

export const getProduct = async (storeId, productId) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/products/${productId}`);
};

/**
 * Orders API
 */
export const getOrders = async (storeId, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString 
    ? `${API_URL}/v1/sub-stores/${storeId}/orders?${queryString}`
    : `${API_URL}/v1/sub-stores/${storeId}/orders`;
  return fetchWithAuth(url);
};

export const getOrder = async (storeId, orderId) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/orders/${orderId}`);
};

export const createOrder = async (storeId, orderData) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/orders`, {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
};

export const updateOrder = async (storeId, orderId, orderData) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/orders/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify(orderData),
  });
};

export const updateOrderStatus = async (storeId, orderId, status) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/orders/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
};

export const getOrderTracking = async (storeId, trackingNumber) => {
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/orders/tracking/${trackingNumber}`);
};

/**
 * Analytics API
 */
export const getSalesAnalytics = async (storeId, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return fetchWithAuth(`${API_URL}/v1/sub-stores/${storeId}/dashboard-stats?${queryString}`);
};

export const getInventoryAnalytics = async (storeId) => {
  // Uses dashboard stats for now
  return getDashboardStats(storeId);
};

export const getCustomerAnalytics = async (storeId) => {
  // Uses dashboard stats for now
  return getDashboardStats(storeId);
};

/**
 * Payments API
 */
export const getPayments = async (storeId) => {
  // Placeholder - needs backend endpoint
  return { data: [], success: true };
};

export const getPaymentSummary = async (storeId) => {
  // Uses dashboard stats for payments info
  return getDashboardStats(storeId);
};

/**
 * Settings API
 */
export const getStoreSettings = async (storeId) => {
  return getStoreInfo(storeId);
};

export const updateStoreSettings = async (storeId, settings) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${storeId}`, {
    method: 'PUT',
    body: JSON.stringify(settings),
  });
};

export default {
  getDashboardStats,
  getStoreInfo,
  getMyStore,
  getProducts,
  getPublishedProducts,
  getProduct,
  getOrders,
  getOrder,
  createOrder,
  updateOrder,
  updateOrderStatus,
  getOrderTracking,
  getSalesAnalytics,
  getInventoryAnalytics,
  getCustomerAnalytics,
  getPayments,
  getPaymentSummary,
  getStoreSettings,
  updateStoreSettings,
};
