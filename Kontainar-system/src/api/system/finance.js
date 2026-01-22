// API Service for Finance Module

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
  update: async (id, data) =>
    apiRequest(`${basePath}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`${basePath}/${id}`, { method: 'DELETE' }),
  getStatistics: async () => apiRequest(`${basePath}/statistics`),
});

export const accountsAPI = {
  ...createCRUD('/v1/system/finance/accounts'),
  getTree: async () => apiRequest('/v1/system/finance/accounts/tree'),
  getTypes: async () => apiRequest('/v1/system/finance/accounts/types'),
  import: async (formData) => {
    // Custom request for file upload
    const token = getAuthToken();
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    // Fetch automatically sets Content-Type to multipart/form-data when body is FormData
    const response = await fetch(`${API_BASE_URL}/v1/system/finance/accounts/import-csv`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Upload failed' }));
      throw new Error(error.message || 'Upload failed');
    }
    return response.json();
  },
};
export const journalsAPI = {
  ...createCRUD('/v1/system/finance/journals'),
  getLedger: async (accountId, params) => {
    const queryParams = new URLSearchParams(params).toString();
    return apiRequest(
      `/v1/system/finance/ledgers/${accountId}${queryParams ? `?${queryParams}` : ''}`,
    );
  },
};
export const cashManagementAPI = createCRUD('/v1/system/finance/cash-management');
export const budgetsAPI = createCRUD('/v1/system/finance/budgets');
export const fixedAssetsAPI = createCRUD('/v1/system/finance/fixed-assets');
export const taxesAPI = createCRUD('/v1/system/finance/taxes');
export const invoicesAPI = createCRUD('/v1/system/finance/invoices');

const financeAPI = {
  accounts: accountsAPI,
  journals: journalsAPI,
  cashManagement: cashManagementAPI,
  budgets: budgetsAPI,
  fixedAssets: fixedAssetsAPI,
  taxes: taxesAPI,
  invoices: invoicesAPI,
};

export default financeAPI;
