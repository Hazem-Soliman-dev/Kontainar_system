// API Service for Pricing Module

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

const createCRUD = (basePath) => ({
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`${basePath}${queryString ? `?${queryString}` : ''}`);
  },
  getById: async (id) => apiRequest(`${basePath}/${id}`),
  create: async (data) => apiRequest(basePath, { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiRequest(`${basePath}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`${basePath}/${id}`, { method: 'DELETE' }),
  getStatistics: async () => apiRequest(`${basePath}/statistics`),
});

export const pricingListsAPI = createCRUD('/v1/system/pricing/lists');
export const promotionsAPI = createCRUD('/v1/system/pricing/promotions');
export const couponsAPI = createCRUD('/v1/system/pricing/coupons');
export const campaignsAPI = createCRUD('/v1/system/pricing/campaigns');
export const loyaltyAPI = createCRUD('/v1/system/pricing/loyalty');
export const marketingAPI = createCRUD('/v1/system/pricing/marketing');

const pricingAPI = {
  lists: pricingListsAPI,
  promotions: promotionsAPI,
  coupons: couponsAPI,
  campaigns: campaignsAPI,
  loyalty: loyaltyAPI,
  marketing: marketingAPI,
};

export default pricingAPI;
