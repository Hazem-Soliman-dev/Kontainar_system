// API Service for Brands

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

// Brands API
export const brandsAPI = {
  // Get all brands
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/brands${queryString ? `?${queryString}` : ''}`);
  },

  // Get brand by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/brands/${id}`);
  },

  // Create brand
  create: async (brandData) => {
    // إذا كانت هناك صورة (base64 string أو File object)، استخدم FormData
    return apiRequest('/v1/system/brands', {
      method: 'POST',
      body: JSON.stringify(brandData),
    });
  },

  // Update brand
  update: async (id, brandData) => {
    // إذا كانت هناك صورة (base64 string أو File object)، استخدم FormData
    return apiRequest(`/v1/system/brands/${id}`, {
      method: 'PUT',
      body: JSON.stringify(brandData),
    });
  },

  // Delete brand
  delete: async (id) => {
    return apiRequest(`/v1/system/brands/${id}`, {
      method: 'DELETE',
    });
  },

  // Get active brands
  getActive: async () => {
    return apiRequest('/v1/system/brands/active');
  },

  // Upload brand logo
  uploadLogo: async (id, logo) => {
    return apiRequest(`/v1/system/brands/${id}/logo`, {
      method: 'POST',
      body: JSON.stringify({ logo }),
    });
  },
};

export default brandsAPI;
