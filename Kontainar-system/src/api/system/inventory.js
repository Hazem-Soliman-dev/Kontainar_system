// API Service for Inventory

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('auth_token') || '';
};

// API request helper
const apiRequest = async (url, options = {}) => {
  const token = getAuthToken();

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'حدث خطأ في الاتصال بالخادم' }));

    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      throw new Error('غير مصرح - يرجى تسجيل الدخول مرة أخرى');
    }

    if (response.status === 422 && error.errors) {
      const errorMessages = Object.values(error.errors).flat();
      throw new Error(errorMessages.join(', ') || error.message || 'البيانات المدخلة غير صحيحة');
    }

    const errorMessage = error.error || error.message || 'حدث خطأ في الاتصال بالخادم';
    console.error('API Error:', error);
    throw new Error(errorMessage);
  }

  return response.json();
};

// Inventory API
export const inventoryAPI = {
  // Get all inventory items
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/inventory${queryString ? `?${queryString}` : ''}`);
  },

  // Get inventory item by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/inventory/${id}`);
  },

  // Create inventory item
  create: async (inventoryData) => {
    return apiRequest('/v1/system/inventory', {
      method: 'POST',
      body: JSON.stringify(inventoryData),
    });
  },

  // Update inventory item
  update: async (id, inventoryData) => {
    return apiRequest(`/v1/system/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(inventoryData),
    });
  },

  // Delete inventory item
  delete: async (id) => {
    return apiRequest(`/v1/system/inventory/${id}`, {
      method: 'DELETE',
    });
  },

  // Get inventory by warehouse
  getByWarehouse: async (warehouseId) => {
    return apiRequest(`/v1/system/inventory/warehouse/${warehouseId}`);
  },

  // Get inventory by product
  getByProduct: async (productId) => {
    return apiRequest(`/v1/system/inventory/product/${productId}`);
  },
};

export default inventoryAPI;

