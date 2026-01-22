// API Service for Inventory Adjustments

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

// Adjustments API
export const adjustmentsAPI = {
  // Get all adjustments
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/adjustments${queryString ? `?${queryString}` : ''}`);
  },

  // Get adjustment by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/adjustments/${id}`);
  },

  // Create adjustment
  create: async (adjustmentData) => {
    return apiRequest('/v1/system/adjustments', {
      method: 'POST',
      body: JSON.stringify(adjustmentData),
    });
  },

  // Update adjustment
  update: async (id, adjustmentData) => {
    return apiRequest(`/v1/system/adjustments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(adjustmentData),
    });
  },

  // Delete adjustment
  delete: async (id) => {
    return apiRequest(`/v1/system/adjustments/${id}`, {
      method: 'DELETE',
    });
  },

  // Update adjustment status
  updateStatus: async (id, status) => {
    return apiRequest(`/v1/system/adjustments/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  // Approve adjustment
  approve: async (id) => {
    return apiRequest(`/v1/system/adjustments/${id}/approve`, {
      method: 'POST',
    });
  },
};

export default adjustmentsAPI;

