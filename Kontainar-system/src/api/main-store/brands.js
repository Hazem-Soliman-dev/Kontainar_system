// API Service for Main Store Brands

import { getApiBaseUrl } from '../../utils/apiConfig';

const API_BASE_URL = getApiBaseUrl();

// API request helper
const apiRequest = async (url, options = {}) => {
  // Build full URL
  const baseUrl = API_BASE_URL.replace(/\/+$/, ''); // Remove trailing slashes
  const endpoint = url.startsWith('/') ? url : `/${url}`;
  const fullUrl = `${baseUrl}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...options.headers,
  };

  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers,
      credentials: 'omit', // Don't send cookies for public API
    });

    if (!response.ok) {
      try {
        const error = await response.json();
        throw new Error(
          error.message || error.error || `حدث خطأ في الاتصال بالخادم (${response.status})`,
        );
      } catch {
        throw new Error(`فشل في تحميل البيانات: ${response.status}`);
      }
    }

    return response.json();
  } catch (error) {
    throw error;
  }
};

export const brandsAPI = {
  // Get all active brands (public)
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();

    if (params.limit) {
      queryParams.append('per_page', params.limit);
    }

    // Default to active brands if endpoint supports it, or just all brands
    // Assuming /v1/shop/brands exists. If not, we might need /v1/system/brands/active (but public?)
    // Let's try /v1/shop/brands first as it fits the pattern.
    const queryString = queryParams.toString();
    const response = await apiRequest(`/v1/shop/brands${queryString ? `?${queryString}` : ''}`);

    if (response.data) {
      return response.data;
    }
    return Array.isArray(response) ? response : [];
  },
};

export default brandsAPI;
