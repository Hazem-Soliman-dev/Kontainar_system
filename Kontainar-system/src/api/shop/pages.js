// API Service for Shop Pages (CMS)

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

// API request helper (no auth required for public pages)
const apiRequest = async (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null; // Page not found, return null to use default content
      }
      const error = await response.json().catch(() => ({ 
        message: `خطأ في الخادم: ${response.status} ${response.statusText}` 
      }));
      throw new Error(error.message || `حدث خطأ في الاتصال بالخادم (${response.status})`);
    }

    return response.json();
  } catch (error) {
    // Handle network errors
    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
      // Return null to use default content if API is not available
      return null;
    }
    // Re-throw other errors
    throw error;
  }
};

export const pagesAPI = {
  // Get page by slug
  getBySlug: async (slug) => {
    try {
      const response = await apiRequest(`/v1/shop/pages/slug/${slug}`);
      return response?.page || null;
    } catch {
      return null;
    }
  },

  // Get page by type
  getByType: async (type) => {
    try {
      const response = await apiRequest(`/v1/shop/pages/type/${type}`);
      return response?.page || null;
    } catch {
      return null;
    }
  },
};

export default pagesAPI;

