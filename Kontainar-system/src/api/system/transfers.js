// API Service for Transfers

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

// Transfers API
export const transfersAPI = {
  // Get all transfers
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/transfers${queryString ? `?${queryString}` : ''}`);
  },

  // Get transfer by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/transfers/${id}`);
  },

  // Create transfer
  create: async (transferData) => {
    return apiRequest('/v1/system/transfers', {
      method: 'POST',
      body: JSON.stringify(transferData),
    });
  },

  // Update transfer
  update: async (id, transferData) => {
    return apiRequest(`/v1/system/transfers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transferData),
    });
  },

  // Delete transfer
  delete: async (id) => {
    return apiRequest(`/v1/system/transfers/${id}`, {
      method: 'DELETE',
    });
  },

  // Update transfer status
  updateStatus: async (id, status) => {
    return apiRequest(`/v1/system/transfers/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  // Complete transfer
  complete: async (id) => {
    return apiRequest(`/v1/system/transfers/${id}/complete`, {
      method: 'POST',
    });
  },
};

export default transfersAPI;

