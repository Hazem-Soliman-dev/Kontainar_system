// API Service for Store Types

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
    'Accept': 'application/json',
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
    
    // إذا كان 401، يعني غير مصرح - قد يكون Token منتهي أو غير موجود
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      throw new Error('غير مصرح - يرجى تسجيل الدخول مرة أخرى');
    }
    
    throw new Error(error.message || 'حدث خطأ في الاتصال بالخادم');
  }

  return response.json();
};

// Store Types API
export const storeTypesAPI = {
  // Get all store types
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/store-types${queryString ? `?${queryString}` : ''}`);
  },

  // Get store type by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/store-types/${id}`);
  },

  // Create store type
  create: async (storeTypeData) => {
    return apiRequest('/v1/system/store-types', {
      method: 'POST',
      body: JSON.stringify(storeTypeData),
    });
  },

  // Update store type
  update: async (id, storeTypeData) => {
    return apiRequest(`/v1/system/store-types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(storeTypeData),
    });
  },

  // Delete store type
  delete: async (id) => {
    return apiRequest(`/v1/system/store-types/${id}`, {
      method: 'DELETE',
    });
  },

  // Get active store types
  getActive: async () => {
    return apiRequest('/v1/system/store-types/active');
  },
};

export default storeTypesAPI;

