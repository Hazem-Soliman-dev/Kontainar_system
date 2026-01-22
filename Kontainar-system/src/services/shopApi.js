/**
 * Handles API calls for customer-facing shop functionality
 */
import { getApiBaseUrl } from '../utils/apiConfig';

const API_URL = getApiBaseUrl();

const getAuthToken = () => localStorage.getItem('auth_token') || localStorage.getItem('token');

const fetchWithAuth = async (url, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    // Network error (no internet, CORS, etc.)
    const error = new Error('فشل الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت');
    error.status = 0;
    error.isNetworkError = true;
    throw error;
  }

  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage =
        errorData.message || errorData.error || errorData.error_message || errorMessage;
    } catch {
      // If response is not JSON, use status text
      errorMessage = response.statusText || errorMessage;
    }
    const error = new Error(errorMessage);
    error.status = response.status;
    error.response = response;

    // Don't log 500 errors to console in production
    if (response.status === 500 && !import.meta.env.DEV) {
      // Suppress console error for 500 in production
    } else if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error(`API Error [${response.status}]:`, url, errorMessage);
    }

    throw error;
  }

  // Handle empty responses
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const text = await response.text();
    if (!text || text.trim() === '') {
      return {};
    }
    try {
      return JSON.parse(text);
    } catch {
      // If JSON parsing fails, return empty object
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn('Failed to parse JSON response:', text);
      }
      return {};
    }
  }

  return response.json();
};

/**
 * Wishlist API
 */
export const getWishlist = async () => {
  return fetchWithAuth(`${API_URL}/v1/wishlist`);
};

export const addToWishlist = async (productId) => {
  return fetchWithAuth(`${API_URL}/v1/wishlist`, {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  });
};

export const removeFromWishlist = async (productId) => {
  return fetchWithAuth(`${API_URL}/v1/wishlist/${productId}`, {
    method: 'DELETE',
  });
};

export const clearWishlist = async () => {
  return fetchWithAuth(`${API_URL}/v1/wishlist`, {
    method: 'DELETE',
  });
};

export const toggleWishlist = async (productId) => {
  return fetchWithAuth(`${API_URL}/v1/wishlist/toggle`, {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  });
};

export const checkWishlist = async (productIds) => {
  return fetchWithAuth(`${API_URL}/v1/wishlist/check`, {
    method: 'POST',
    body: JSON.stringify({ product_ids: productIds }),
  });
};

/**
 * Orders API
 */
export const getOrders = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return fetchWithAuth(`${API_URL}/v1/customer/orders?${queryString}`);
};

export const getOrder = async (orderId) => {
  return fetchWithAuth(`${API_URL}/v1/customer/orders/${orderId}`);
};

export const cancelOrder = async (orderId) => {
  return fetchWithAuth(`${API_URL}/v1/customer/orders/${orderId}/cancel`, {
    method: 'POST',
  });
};

/**
 * Addresses API
 */
export const getAddresses = async () => {
  return fetchWithAuth(`${API_URL}/v1/customer/addresses`);
};

export const getAddress = async (addressId) => {
  return fetchWithAuth(`${API_URL}/v1/customer/addresses/${addressId}`);
};

export const createAddress = async (addressData) => {
  return fetchWithAuth(`${API_URL}/v1/customer/addresses`, {
    method: 'POST',
    body: JSON.stringify(addressData),
  });
};

export const updateAddress = async (addressId, addressData) => {
  return fetchWithAuth(`${API_URL}/v1/customer/addresses/${addressId}`, {
    method: 'PUT',
    body: JSON.stringify(addressData),
  });
};

export const deleteAddress = async (addressId) => {
  return fetchWithAuth(`${API_URL}/v1/customer/addresses/${addressId}`, {
    method: 'DELETE',
  });
};

export const setDefaultAddress = async (addressId) => {
  return fetchWithAuth(`${API_URL}/v1/customer/addresses/${addressId}/default`, {
    method: 'POST',
  });
};

/**
 * Account/Profile API
 */
export const getProfile = async () => {
  return fetchWithAuth(`${API_URL}/v1/customer/profile`);
};

export const updateProfile = async (profileData) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('غير مصرح لك بالوصول. يرجى تسجيل الدخول.');
  }

  // If there's a file, use FormData
  if (profileData.avatar && profileData.avatar instanceof File) {
    const formData = new FormData();

    // Add text fields
    if (profileData.name) formData.append('name', profileData.name);
    if (profileData.phone !== undefined) formData.append('phone', profileData.phone || '');
    if (profileData.notification_preferences) {
      // Convert boolean to string for FormData
      formData.append(
        'notification_preferences[email_orders]',
        profileData.notification_preferences.email_orders ? '1' : '0',
      );
      formData.append(
        'notification_preferences[email_promotions]',
        profileData.notification_preferences.email_promotions ? '1' : '0',
      );
      formData.append(
        'notification_preferences[sms_orders]',
        profileData.notification_preferences.sms_orders ? '1' : '0',
      );
    }

    // Add avatar file
    formData.append('avatar', profileData.avatar);

    const headers = {
      Accept: 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      // Don't set Content-Type for FormData, browser will set it with boundary
    };

    // Add _method override for PUT
    formData.append('_method', 'PUT');

    const response = await fetch(`${API_URL}/v1/customer/profile`, {
      method: 'POST',
      headers,
      body: formData,
      credentials: 'include', // Include credentials for CORS
      redirect: 'manual', // Prevent automatic redirects
    });

    // Check if response was redirected
    if (response.type === 'opaqueredirect' || response.status === 0) {
      throw new Error('تم إعادة التوجيه. يرجى التحقق من التوثيق.');
    }

    // Handle redirect status codes
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('Location');
      if (location && !location.includes('/api/')) {
        throw new Error('تم إعادة التوجيه إلى: ' + location + '. يرجى التحقق من التوثيق.');
      }
    }

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      let errorDetails = null;
      try {
        const errorData = await response.json();
        errorMessage =
          errorData.message || errorData.error || errorData.error_message || errorMessage;
        errorDetails = errorData.errors || errorData.error_details;
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
      const error = new Error(errorMessage);
      error.status = response.status;
      error.response = response;
      error.details = errorDetails;
      throw error;
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const text = await response.text();
      if (!text || text.trim() === '') {
        return {};
      }
      try {
        return JSON.parse(text);
      } catch {
        return {};
      }
    }

    return response.json();
  } else {
    // No file, use JSON
    return fetchWithAuth(`${API_URL}/v1/customer/profile`, {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }
};

export const getDashboardStats = async () => {
  return fetchWithAuth(`${API_URL}/v1/customer/dashboard`);
};

export const updatePassword = async (passwordData) => {
  return fetchWithAuth(`${API_URL}/v1/customer/password`, {
    method: 'PUT',
    body: JSON.stringify({
      current_password: passwordData.currentPassword,
      password: passwordData.newPassword,
      password_confirmation: passwordData.confirmPassword,
    }),
  });
};

/**
 * Public Content API
 */
export const getBlogPosts = async () => {
  return fetchWithAuth(`${API_URL}/v1/shop/blogs`);
};

export const getCareers = async () => {
  return fetchWithAuth(`${API_URL}/v1/shop/careers`);
};

export const getPortfolio = async () => {
  return fetchWithAuth(`${API_URL}/v1/shop/portfolio`);
};

export const getFaq = async () => {
  return fetchWithAuth(`${API_URL}/v1/shop/faq`);
};

export const getAbout = async () => {
  return fetchWithAuth(`${API_URL}/v1/shop/pages/type/about`);
};

export const getPageByType = async (type) => {
  return fetchWithAuth(`${API_URL}/v1/shop/pages/type/${type}`);
};

export const getPolicies = async () => {
  return fetchWithAuth(`${API_URL}/v1/shop/policies`);
};

/**
 * Public Requests API
 */
export const contactUs = async (data) => {
  return fetchWithAuth(`${API_URL}/v1/shop/contact-us`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const requestBecomeSeller = async (data) => {
  return fetchWithAuth(`${API_URL}/v1/shop/become-seller`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const requestBecomeSupplier = async (data) => {
  return fetchWithAuth(`${API_URL}/v1/shop/become-supplier`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export default {
  // Wishlist
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  toggleWishlist,
  checkWishlist,
  // Orders
  getOrders,
  getOrder,
  cancelOrder,
  // Addresses
  getAddresses,
  getAddress,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  // Profile
  getProfile,
  updateProfile,
  updatePassword,
  getDashboardStats,
  // Public Content
  getBlogPosts,
  getCareers,
  getPortfolio,
  getFaq,
  getAbout,
  getPageByType,
  getPolicies,
  // Public Requests
  contactUs,
  requestBecomeSeller,
  requestBecomeSupplier,
};
