// API Service for Specifications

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
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: 'حدث خطأ في الاتصال بالخادم' };
    }

    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      throw new Error('غير مصرح - يرجى تسجيل الدخول مرة أخرى');
    }

    if (response.status === 422 && errorData.errors) {
      const errorMessages = Object.values(errorData.errors).flat().join(', ');
      throw new Error(errorMessages || 'خطأ في التحقق من البيانات');
    }

    if (response.status === 500) {
      throw new Error(errorData.message || errorData.error || 'حدث خطأ في الخادم');
    }

    throw new Error(errorData.message || errorData.error || 'حدث خطأ في الاتصال بالخادم');
  }

  return response.json();
};

// Specifications API
export const specificationsAPI = {
  // Get all specifications
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/specifications${queryString ? `?${queryString}` : ''}`);
  },

  // Get specification by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/specifications/${id}`);
  },

  // Create new specification
  create: async (data) => {
    return apiRequest('/v1/system/specifications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Update specification
  update: async (id, data) => {
    return apiRequest(`/v1/system/specifications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Delete specification
  delete: async (id) => {
    return apiRequest(`/v1/system/specifications/${id}`, {
      method: 'DELETE',
    });
  },
};

export default specificationsAPI;
