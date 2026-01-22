// API Service for Main Store Products

import { getApiBaseUrl } from '../../utils/apiConfig';

const API_BASE_URL = getApiBaseUrl();

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('auth_token') || '';
};

// API request helper
const apiRequest = async (url, options = {}) => {
  const token = getAuthToken();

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

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers,
      credentials: 'omit', // Don't send cookies for public API
    });

    if (!response.ok) {
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        try {
          const error = await response.json();
          throw new Error(
            error.message || error.error || `حدث خطأ في الاتصال بالخادم (${response.status})`,
          );
        } catch {
          throw new Error(`فشل في تحميل البيانات: ${response.status}`);
        }
      } else {
        // Response is not JSON (likely HTML error page)
        await response.text(); // Consume response body
        throw new Error(
          `الخادم أرجع HTML بدلاً من JSON. Status: ${response.status}. URL: ${fullUrl}`,
        );
      }
    }

    // Check if response is JSON before parsing
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      await response.text(); // Consume response body
      throw new Error(`الخادم أرجع استجابة غير صحيحة (${contentType}). URL: ${fullUrl}`);
    }

    return response.json();
  } catch (error) {
    // Handle network errors (connection refused, timeout, etc.)
    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
      throw new Error(
        'لا يمكن الاتصال بالخادم. يرجى التأكد من أن الـ API server قيد التشغيل على ' + API_BASE_URL,
      );
    }
    // Re-throw other errors
    throw error;
  }
};

export const productsAPI = {
  // Get all published products (public - no auth required)
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();

    // Add search parameter
    if (params.search) {
      queryParams.append('search', params.search);
    }

    // Add category filters
    if (params.category_id) {
      queryParams.append('category_id', params.category_id);
    }
    if (params.main_category_id) {
      queryParams.append('main_category_id', params.main_category_id);
    }
    if (params.sub_category_id) {
      queryParams.append('sub_category_id', params.sub_category_id);
    }

    // Add featured filter
    if (params.featured !== undefined && params.featured !== null) {
      queryParams.append('featured', params.featured ? '1' : '0');
    }

    // Add sorting
    if (params.ordering) {
      // Direct mapping if already formatted or simplistic mapping
      queryParams.append('sort_by', params.ordering);
      if (params.sort_order) {
        queryParams.append('sort_order', params.sort_order);
      }
    } else if (params.sort_by) {
      // Legacy support or direct passing
      queryParams.append('sort_by', params.sort_by);
      if (params.sort_order) {
        queryParams.append('sort_order', params.sort_order);
      }
    }

    // Add pagination
    if (params.limit) {
      queryParams.append('per_page', params.limit);
    }
    if (params.page) {
      queryParams.append('page', params.page);
    }

    // Append any other params dynamically (e.g. brand_id, formula)
    Object.keys(params).forEach((key) => {
      if (
        [
          'search',
          'category_id',
          'main_category_id',
          'sub_category_id',
          'featured',
          'ordering',
          'limit',
          'page',
        ].includes(key)
      ) {
        return; // Already handled
      }
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });

    const queryString = queryParams.toString();
    // Use public shop endpoint - no auth required
    const response = await apiRequest(`/v1/shop/products${queryString ? `?${queryString}` : ''}`);

    // Handle response format
    if (response.data) {
      return {
        data: response.data,
        meta: response.meta || {
          total: response.data.length,
          page: 1,
          limit: params.limit || response.data.length,
          totalPages: 1,
        },
      };
    }

    // Handle collection response format
    return {
      data: Array.isArray(response) ? response : [],
      meta: {
        total: Array.isArray(response) ? response.length : 0,
        page: 1,
        limit: params.limit || (Array.isArray(response) ? response.length : 0),
        totalPages: 1,
      },
    };
  },

  // Get single published product by ID (public)
  getById: async (id) => {
    const response = await apiRequest(`/v1/shop/products/${id}`);

    // Handle Laravel resource response format
    if (response.data) {
      return {
        data: response.data,
      };
    }

    // Handle direct object response
    return {
      data: response,
    };
  },

  // Add a review to a product
  addReview: async (id, data) => {
    return apiRequest(`/v1/shop/product-reviews`, {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        product_id: id,
      }),
    });
  },
};

export default productsAPI;
