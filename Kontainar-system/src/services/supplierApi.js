/**
 * Supplier API Service
 * Centralized API calls for supplier-related operations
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
export const getDashboardStats = async (supplierId) => {
  return fetchWithAuth(`${API_URL}/v1/suppliers/${supplierId}/dashboard-stats`);
};

/**
 * Products API - Supplier's own product catalog
 */
export const getProducts = async (supplierId, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString 
    ? `${API_URL}/v1/supplier/products?${queryString}`
    : `${API_URL}/v1/supplier/products`;
  return fetchWithAuth(url);
};

export const getProductStats = async () => {
  return fetchWithAuth(`${API_URL}/v1/supplier/products/stats`);
};

export const getProduct = async (productId) => {
  return fetchWithAuth(`${API_URL}/v1/supplier/products/${productId}`);
};

export const createProduct = async (productData) => {
  return fetchWithAuth(`${API_URL}/v1/supplier/products`, {
    method: 'POST',
    body: JSON.stringify(productData),
  });
};

export const updateProduct = async (productId, productData) => {
  return fetchWithAuth(`${API_URL}/v1/supplier/products/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  });
};

export const deleteProduct = async (productId) => {
  return fetchWithAuth(`${API_URL}/v1/supplier/products/${productId}`, {
    method: 'DELETE',
  });
};

/**
 * Orders API - Orders containing supplier's products
 */
export const getOrders = async (supplierId, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString 
    ? `${API_URL}/v1/supplier/orders?${queryString}`
    : `${API_URL}/v1/supplier/orders`;
  return fetchWithAuth(url);
};

export const getOrderStats = async () => {
  return fetchWithAuth(`${API_URL}/v1/supplier/orders/stats`);
};

export const getNewOrders = async (supplierId) => {
  return getOrders(supplierId, { status: 'pending' });
};

export const getOrderHistory = async (supplierId) => {
  return fetchWithAuth(`${API_URL}/v1/supplier/orders`);
};

export const getOrder = async (orderId) => {
  return fetchWithAuth(`${API_URL}/v1/supplier/orders/${orderId}`);
};

// Note: Suppliers can view orders but not change status (that's Main Store's job)
export const updateOrderStatus = async (orderId, status) => {
  return fetchWithAuth(`${API_URL}/v1/main-store/orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
};

export const acceptOrder = async (orderId) => {
  return updateOrderStatus(orderId, 'processing');
};

export const rejectOrder = async (orderId) => {
  return updateOrderStatus(orderId, 'cancelled');
};

/**
 * Invoices API
 */
export const getInvoices = async (supplierId) => {
  // Placeholder - would need backend endpoint
  return fetchWithAuth(`${API_URL}/v1/main-store/orders?include=invoice`);
};

/**
 * Returns API
 */
export const getReturns = async (supplierId) => {
  // Placeholder - would need backend endpoint
  return { data: [], success: true };
};

/**
 * Categories API
 */
export const getCategories = async () => {
  return fetchWithAuth(`${API_URL}/v1/system/departments`);
};

/**
 * Brands API
 */
export const getBrands = async () => {
  return fetchWithAuth(`${API_URL}/v1/system/brands`);
};

/**
 * Customers API
 */
export const getCustomers = async (supplierId) => {
  // Would need specific endpoint
  return { data: [], success: true };
};

/**
 * Support Tickets API
 */
export const getSupportTickets = async (supplierId) => {
  // Placeholder - needs backend endpoint
  return { data: [], success: true };
};

export const createSupportTicket = async (supplierId, ticketData) => {
  // Placeholder - needs backend endpoint
  return { data: ticketData, success: true };
};

export const updateSupportTicket = async (supplierId, ticketId, ticketData) => {
  // Placeholder - needs backend endpoint
  return { data: ticketData, success: true };
};

export const deleteSupportTicket = async (supplierId, ticketId) => {
  // Placeholder - needs backend endpoint
  return { success: true };
};

/**
 * Contract API
 */
export const getContract = async (supplierId) => {
  // Placeholder - needs backend endpoint
  return { data: null, success: true };
};

export default {
  getDashboardStats,
  getProducts,
  getProductStats,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getOrders,
  getOrderStats,
  getNewOrders,
  getOrderHistory,
  getOrder,
  updateOrderStatus,
  acceptOrder,
  rejectOrder,
  getInvoices,
  getReturns,
  getCategories,
  getBrands,
  getCustomers,
  getSupportTickets,
  createSupportTicket,
  updateSupportTicket,
  deleteSupportTicket,
  getContract,
};
