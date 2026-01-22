// API Service for System Orders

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
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
};

// Orders API
export const ordersAPI = {
  // Get orders statistics
  getStatistics: async () => {
    return apiRequest('/v1/system/orders/statistics');
  },

  // Get all orders
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/orders${queryString ? `?${queryString}` : ''}`);
  },

  // Get order by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/orders/${id}`);
  },
};

export default ordersAPI;
