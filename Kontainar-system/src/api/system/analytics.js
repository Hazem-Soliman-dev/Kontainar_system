// API Service for Analytics Module

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

const getAuthToken = () => localStorage.getItem('auth_token') || '';

const apiRequest = async (url, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...options.headers,
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${url}`, { ...options, headers });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'حدث خطأ في الاتصال بالخادم' }));
    throw new Error(error.message || 'API request failed');
  }
  return response.json();
};

const createReport = (basePath) => ({
  getData: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`${basePath}${queryString ? `?${queryString}` : ''}`);
  },
  getSummary: async () => apiRequest(`${basePath}/summary`),
  export: async (format = 'xlsx') => apiRequest(`${basePath}/export?format=${format}`),
});

export const salesReportsAPI = createReport('/v1/system/analytics/sales');
export const inventoryReportsAPI = createReport('/v1/system/analytics/inventory');
export const searchReportsAPI = createReport('/v1/system/analytics/search');
export const customerReportsAPI = createReport('/v1/system/analytics/customers');
export const marketingReportsAPI = createReport('/v1/system/analytics/marketing');

const analyticsAPI = {
  sales: salesReportsAPI,
  inventory: inventoryReportsAPI,
  search: searchReportsAPI,
  customers: customerReportsAPI,
  marketing: marketingReportsAPI,
};

export default analyticsAPI;
