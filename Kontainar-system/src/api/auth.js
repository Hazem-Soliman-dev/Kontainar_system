// API Service for Authentication

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

// API request helper
const apiRequest = async (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let error;
    try {
      error = await response.json();
    } catch {
      error = { message: 'حدث خطأ في الاتصال بالخادم' };
    }

    // معالجة Validation Errors من Laravel (422)
    if (response.status === 422 && error.errors) {
      const errorMessages = Object.values(error.errors).flat();
      const errorMessage =
        errorMessages.join(', ') || error.message || 'البيانات المدخلة غير صحيحة';
      const validationError = new Error(errorMessage);
      validationError.status = 422;
      validationError.errors = error.errors;
      throw validationError;
    }

    // معالجة Unauthorized (401)
    if (response.status === 401) {
      const unauthorizedError = new Error(error.message || 'غير مصرح - يرجى تسجيل الدخول');
      unauthorizedError.status = 401;
      throw unauthorizedError;
    }

    throw new Error(error.message || 'حدث خطأ في الاتصال بالخادم');
  }

  return response.json();
};

// Auth API
export const authAPI = {
  // Login
  login: async (email, password) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.success && response.data?.token) {
      // حفظ Token في localStorage
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // إطلاق custom event لمزامنة تسجيل الدخول في كل التابات والمكونات
      window.dispatchEvent(
        new CustomEvent('auth:login', {
          detail: {
            user: response.data.user,
            timestamp: Date.now(),
          },
        }),
      );
    }

    return response;
  },

  // Register
  register: async (name, email, password, password_confirmation) => {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, password_confirmation }),
    });

    if (response.success && response.data?.token) {
      // حفظ Token في localStorage
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // إطلاق custom event لمزامنة التسجيل في كل التابات والمكونات
      window.dispatchEvent(
        new CustomEvent('auth:login', {
          detail: {
            user: response.data.user,
            timestamp: Date.now(),
          },
        }),
      );
    }

    return response;
  },

  // Logout
  logout: async () => {
    const token = localStorage.getItem('auth_token');

    if (token) {
      try {
        await apiRequest('/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch {
        // Silently handle logout errors - token may already be invalid
        // User is logged out locally regardless of API response
      }
    }

    // حذف Token من localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');

    // إطلاق custom event لمزامنة تسجيل الخروج في كل التابات والمكونات
    window.dispatchEvent(new CustomEvent('auth:logout', { detail: { timestamp: Date.now() } }));

    // Note: StorageEvent cannot be manually created in browsers
    // The 'storage' event is automatically fired by the browser when localStorage changes
    // in other tabs/windows, so we don't need to manually dispatch it
  },

  // Get current user
  getCurrentUser: async () => {
    const token = localStorage.getItem('auth_token');

    if (!token) {
      return null;
    }

    try {
      const response = await apiRequest('/auth/user', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.success) {
        localStorage.setItem('user', JSON.stringify(response.data));
        // إطلاق event لتحديث حالة المستخدم
        window.dispatchEvent(
          new CustomEvent('auth:user-updated', {
            detail: { user: response.data, timestamp: Date.now() },
          }),
        );
        return response.data;
      }
    } catch {
      // إذا كان Token غير صالح، احذفه
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');

      // إطلاق event لتسجيل الخروج التلقائي
      window.dispatchEvent(new CustomEvent('auth:logout', { detail: { timestamp: Date.now() } }));
    }

    return null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('auth_token');
  },

  // Get stored user
  getStoredUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user can see cost (only super_admin can see cost, admin cannot)
  canSeeCost: () => {
    const user = authAPI.getStoredUser();
    return user?.role === 'super_admin';
  },

  // Check if user is super admin
  isSuperAdmin: () => {
    const user = authAPI.getStoredUser();
    return user?.role === 'super_admin';
  },

  // Check if user is admin or super admin
  isAdminOrSuperAdmin: () => {
    const user = authAPI.getStoredUser();
    return user?.role === 'admin' || user?.role === 'super_admin';
  },

  // Google OAuth
  googleRedirect: async () => {
    const response = await apiRequest('/auth/google/redirect');
    if (response.success && response.url) {
      window.location.href = response.url;
    }
    return response;
  },
};

export default authAPI;
