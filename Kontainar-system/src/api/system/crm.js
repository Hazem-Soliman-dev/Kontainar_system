// API Service for CRM Module (Leads, Customers, Opportunities, Activities, Segments)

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

// Leads API
export const leadsAPI = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/crm/leads${queryString ? `?${queryString}` : ''}`);
  },
  getById: async (id) => apiRequest(`/v1/system/crm/leads/${id}`),
  create: async (data) => apiRequest('/v1/system/crm/leads', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiRequest(`/v1/system/crm/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`/v1/system/crm/leads/${id}`, { method: 'DELETE' }),
  getStatistics: async () => apiRequest('/v1/system/crm/leads/statistics'),
};

// Customers API
export const customersAPI = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/crm/customers${queryString ? `?${queryString}` : ''}`);
  },
  getById: async (id) => apiRequest(`/v1/system/crm/customers/${id}`),
  create: async (data) => apiRequest('/v1/system/crm/customers', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiRequest(`/v1/system/crm/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`/v1/system/crm/customers/${id}`, { method: 'DELETE' }),
  getStatistics: async () => apiRequest('/v1/system/crm/customers/statistics'),
};

// Opportunities API
export const opportunitiesAPI = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/crm/opportunities${queryString ? `?${queryString}` : ''}`);
  },
  getById: async (id) => apiRequest(`/v1/system/crm/opportunities/${id}`),
  create: async (data) => apiRequest('/v1/system/crm/opportunities', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiRequest(`/v1/system/crm/opportunities/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`/v1/system/crm/opportunities/${id}`, { method: 'DELETE' }),
  getStatistics: async () => apiRequest('/v1/system/crm/opportunities/statistics'),
};

// Activities API
export const activitiesAPI = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/crm/activities${queryString ? `?${queryString}` : ''}`);
  },
  getById: async (id) => apiRequest(`/v1/system/crm/activities/${id}`),
  create: async (data) => apiRequest('/v1/system/crm/activities', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiRequest(`/v1/system/crm/activities/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`/v1/system/crm/activities/${id}`, { method: 'DELETE' }),
  getStatistics: async () => apiRequest('/v1/system/crm/activities/statistics'),
};

// Segments API
export const segmentsAPI = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/crm/segments${queryString ? `?${queryString}` : ''}`);
  },
  getById: async (id) => apiRequest(`/v1/system/crm/segments/${id}`),
  create: async (data) => apiRequest('/v1/system/crm/segments', { method: 'POST', body: JSON.stringify(data) }),
  update: async (id, data) => apiRequest(`/v1/system/crm/segments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: async (id) => apiRequest(`/v1/system/crm/segments/${id}`, { method: 'DELETE' }),
  getStatistics: async () => apiRequest('/v1/system/crm/segments/statistics'),
};

// Default export with all CRM APIs
const crmAPI = {
  leads: leadsAPI,
  customers: customersAPI,
  opportunities: opportunitiesAPI,
  activities: activitiesAPI,
  segments: segmentsAPI,
};

export default crmAPI;
