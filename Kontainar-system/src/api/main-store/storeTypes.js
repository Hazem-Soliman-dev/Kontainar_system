import { getApiBaseUrl } from '../../utils/apiConfig';

const API_BASE_URL = getApiBaseUrl();

const apiRequest = async (endpoint, options = {}) => {
  const fullUrl = `${API_BASE_URL.replace(/\/+$/, '')}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API call failed: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
};

export const storeTypesAPI = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const endpoint = `/v1/shop/store-types${queryParams ? `?${queryParams}` : ''}`;
    return apiRequest(endpoint);
  },

  getById: async (id) => {
    return apiRequest(`/v1/shop/store-types/${id}`);
  },
};

export default storeTypesAPI;
