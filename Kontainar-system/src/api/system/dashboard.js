// API Service for System Dashboard

import { getApiBaseUrl } from '../../utils/apiConfig.js';

const API_BASE_URL = getApiBaseUrl();

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('auth_token') || '';
};

// API request helper
const apiRequest = async (url, options = {}) => {
  // Wait a bit to ensure token is available (in case of recent login)
  const token = getAuthToken();

  if (!token) {
    throw new Error('غير مصرح - يرجى تسجيل الدخول');
  }

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
    ...options.headers,
  };

  // Build full URL
  const baseUrl = API_BASE_URL.replace(/\/+$/, ''); // Remove trailing slashes
  const endpoint = url.startsWith('/') ? url : `/${url}`;
  const fullUrl = `${baseUrl}${endpoint}`;

  const response = await fetch(fullUrl, {
    ...options,
    headers,
  });

  if (!response.ok) {
    // Handle 401 Unauthorized
    if (response.status === 401) {
      // Clear invalid token
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      
      // Dispatch logout event
      window.dispatchEvent(new CustomEvent('auth:logout', { detail: { timestamp: Date.now() } }));
      
      throw new Error('غير مصرح - يرجى تسجيل الدخول مرة أخرى');
    }
    
    const error = await response.json().catch(() => ({ message: 'حدث خطأ في الاتصال بالخادم' }));
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
};

// Dashboard API
export const dashboardAPI = {
  // Get dashboard statistics
  getStatistics: async (range = '30d') => {
    return apiRequest(`/v1/system/dashboard/statistics?range=${range}`);
  },
};

export default dashboardAPI;
