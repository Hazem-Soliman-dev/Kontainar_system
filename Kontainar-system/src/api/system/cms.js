// API Service for CMS Module
import { getApiBaseUrl } from '../../utils/apiConfig';

const API_BASE_URL = getApiBaseUrl();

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
  update: async (id, data) =>
    apiRequest(`${basePath}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`${basePath}/${id}`, { method: 'DELETE' }),
  getStatistics: async () => apiRequest(`${basePath}/statistics`),
});

// Pages API (unified CMS pages management)
export const pagesAPI = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/cms/pages${queryString ? `?${queryString}` : ''}`);
  },
  getByType: async (type) => apiRequest(`/v1/system/cms/pages/type/${type}`),
  getById: async (id) => apiRequest(`/v1/system/cms/pages/${id}`),
  create: async (data) =>
    apiRequest('/v1/system/cms/pages', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) =>
    apiRequest(`/v1/system/cms/pages/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateByType: async (type, data) =>
    apiRequest(`/v1/system/cms/pages/type/${type}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`/v1/system/cms/pages/${id}`, { method: 'DELETE' }),
};

// Legacy APIs (for backward compatibility)
export const blogsAPI = createCRUD('/v1/system/cms/blogs');
export const careersAPI = createCRUD('/v1/system/cms/careers');
export const faqAPI = createCRUD('/v1/system/cms/faq');
export const formsAPI = createCRUD('/v1/system/cms/forms');
export const mediaAPI = createCRUD('/v1/system/cms/media');
export const policiesAPI = createCRUD('/v1/system/cms/policies');
export const portfolioAPI = createCRUD('/v1/system/cms/portfolio');
export const cmsPricingAPI = createCRUD('/v1/system/cms/pricing');
export const seoAPI = createCRUD('/v1/system/cms/seo');
export const translationsAPI = createCRUD('/v1/system/cms/translations');
export const offersAPI = createCRUD('/v1/system/cms/offers');
export const sellersAPI = createCRUD('/v1/system/cms/become-seller');
export const cmsSupplierAPI = createCRUD('/v1/system/cms/become-supplier');

const cmsAPI = {
  pages: pagesAPI, // Unified pages API
  blogs: blogsAPI,
  careers: careersAPI,
  faq: faqAPI,
  forms: formsAPI,
  media: mediaAPI,
  policies: policiesAPI,
  portfolio: portfolioAPI,
  pricing: cmsPricingAPI,
  seo: seoAPI,
  translations: translationsAPI,
  offers: offersAPI,
  sellers: sellersAPI,
  suppliers: cmsSupplierAPI,
};

export default cmsAPI;
