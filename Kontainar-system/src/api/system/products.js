// API Service for Products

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

  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'حدث خطأ في الاتصال بالخادم' }));

    // إذا كان 401، يعني غير مصرح - قد يكون Token منتهي أو غير موجود
    if (response.status === 401) {
      // حذف Token غير الصالح
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      throw new Error('غير مصرح - يرجى تسجيل الدخول مرة أخرى');
    }

    // معالجة Validation Errors
    if (response.status === 422 && error.errors) {
      const errorMessages = Object.values(error.errors).flat();
      throw new Error(errorMessages.join(', ') || error.message || 'البيانات المدخلة غير صحيحة');
    }

    // عرض رسالة الخطأ من Backend إذا كانت متوفرة
    const errorMessage = error.error || error.message || 'حدث خطأ في الاتصال بالخادم';
    // Log error in development only
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('API Error:', error);
    }
    throw new Error(errorMessage);
  }

  return response.json();
};

// Products API
export const productsAPI = {
  // Get all products
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/products${queryString ? `?${queryString}` : ''}`);
  },

  // Get product by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/products/${id}`);
  },

  // Create product
  create: async (productData) => {
    return apiRequest('/v1/system/products', {
      method: 'POST',
      body: productData instanceof FormData ? productData : JSON.stringify(productData),
    });
  },

  // Update product
  update: async (id, productData) => {
    return apiRequest(`/v1/system/products/${id}`, {
      method: 'PUT', // Note: Laravel might need POST with _method=PUT for FormData
      body: productData instanceof FormData ? productData : JSON.stringify(productData),
    });
  },

  // Delete product
  delete: async (id) => {
    return apiRequest(`/v1/system/products/${id}`, {
      method: 'DELETE',
    });
  },

  // Search products
  search: async (query, params = {}) => {
    const queryParams = new URLSearchParams({ q: query, ...params });
    return apiRequest(`/v1/system/products/search?${queryParams.toString()}`);
  },

  // Get products statistics
  getStatistics: async () => {
    return apiRequest('/v1/system/products/statistics');
  },

  // Import products
  import: async (products) => {
    return apiRequest('/v1/system/products/import', {
      method: 'POST',
      body: JSON.stringify({ products }),
    });
  },
};

export default productsAPI;
