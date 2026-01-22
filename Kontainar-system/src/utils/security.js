/**
 * Security Utilities
 * Input sanitization, CSRF handling, and secure data management
 */

/**
 * Sanitize HTML input to prevent XSS attacks
 * @param {string} input - The input string to sanitize
 * @returns {string} Sanitized string
 */
export const sanitizeHTML = (input) => {
  if (!input || typeof input !== 'string') return '';
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
    '/': '&#x2F;',
    '`': '&#x60;',
    '=': '&#x3D;',
  };
  
  return input.replace(/[&<>"'`=/]/g, (char) => map[char]);
};

/**
 * Sanitize object values recursively
 * @param {object} obj - Object to sanitize
 * @returns {object} Sanitized object
 */
export const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }
  
  const sanitized = {};
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (typeof value === 'string') {
      sanitized[key] = sanitizeHTML(value);
    } else if (typeof value === 'object') {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate Saudi phone number format
 * @param {string} phone - Phone number to validate
 * @returns {boolean}
 */
export const isValidSaudiPhone = (phone) => {
  // Accepts: 05xxxxxxxx, 5xxxxxxxx, +9665xxxxxxxx
  const phoneRegex = /^(\+966|0)?5\d{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} Validation result with strength score
 */
export const validatePassword = (password) => {
  const result = {
    isValid: false,
    strength: 0,
    messages: [],
  };

  if (!password) {
    result.messages.push('كلمة المرور مطلوبة');
    return result;
  }

  if (password.length < 8) {
    result.messages.push('يجب أن تكون كلمة المرور 8 أحرف على الأقل');
  } else {
    result.strength += 1;
  }

  if (!/[a-z]/.test(password)) {
    result.messages.push('يجب أن تحتوي على حرف صغير');
  } else {
    result.strength += 1;
  }

  if (!/[A-Z]/.test(password)) {
    result.messages.push('يجب أن تحتوي على حرف كبير');
  } else {
    result.strength += 1;
  }

  if (!/\d/.test(password)) {
    result.messages.push('يجب أن تحتوي على رقم');
  } else {
    result.strength += 1;
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    result.messages.push('يجب أن تحتوي على رمز خاص');
  } else {
    result.strength += 1;
  }

  result.isValid = result.strength >= 3;
  result.label = result.strength <= 1 ? 'ضعيف' : result.strength <= 3 ? 'متوسط' : 'قوي';

  return result;
};

/**
 * CSRF Token Management
 */
class CSRFManager {
  constructor() {
    this.tokenKey = 'csrf_token';
    this.headerName = 'X-CSRF-TOKEN';
  }

  /**
   * Get stored CSRF token
   */
  getToken() {
    return localStorage.getItem(this.tokenKey) || 
           document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  }

  /**
   * Store CSRF token
   */
  setToken(token) {
    localStorage.setItem(this.tokenKey, token);
  }

  /**
   * Get headers with CSRF token
   */
  getHeaders() {
    const token = this.getToken();
    return token ? { [this.headerName]: token } : {};
  }

  /**
   * Clear stored token
   */
  clearToken() {
    localStorage.removeItem(this.tokenKey);
  }
}

export const csrfManager = new CSRFManager();

/**
 * Rate Limiting Tracker
 * Client-side rate limit tracking for user feedback
 */
class RateLimitTracker {
  constructor() {
    this.requests = new Map();
    this.defaultLimit = 60; // requests per minute
    this.defaultWindow = 60000; // 1 minute in ms
  }

  /**
   * Check if rate limit is exceeded
   * @param {string} endpoint - API endpoint
   * @returns {object} Rate limit status
   */
  check(endpoint) {
    const now = Date.now();
    const key = endpoint.replace(/\/\d+/g, '/:id'); // Normalize endpoints
    
    if (!this.requests.has(key)) {
      this.requests.set(key, []);
    }

    const timestamps = this.requests.get(key);
    
    // Clean old timestamps
    const validTimestamps = timestamps.filter(t => now - t < this.defaultWindow);
    this.requests.set(key, validTimestamps);

    return {
      remaining: Math.max(0, this.defaultLimit - validTimestamps.length),
      isLimited: validTimestamps.length >= this.defaultLimit,
      resetTime: validTimestamps.length > 0 
        ? new Date(validTimestamps[0] + this.defaultWindow)
        : null,
    };
  }

  /**
   * Record a request
   * @param {string} endpoint 
   */
  record(endpoint) {
    const key = endpoint.replace(/\/\d+/g, '/:id');
    
    if (!this.requests.has(key)) {
      this.requests.set(key, []);
    }
    
    this.requests.get(key).push(Date.now());
  }

  /**
   * Handle rate limit response from server
   */
  handleRateLimitResponse(retryAfter) {
    return {
      isLimited: true,
      retryAfter: parseInt(retryAfter) || 60,
      message: `تم تجاوز الحد المسموح. يرجى الانتظار ${retryAfter || 60} ثانية.`,
    };
  }
}

export const rateLimiter = new RateLimitTracker();

/**
 * Secure Storage
 * Wrapper for localStorage with optional encryption awareness
 */
export const secureStorage = {
  /**
   * Store data securely
   * @param {string} key 
   * @param {any} value 
   * @param {boolean} sensitive - If true, don't log in dev
   */
  set(key, value, sensitive = false) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
    } catch (error) {
      if (!sensitive) {
        console.error('Storage error:', error);
      }
    }
  },

  /**
   * Retrieve data
   * @param {string} key 
   * @param {any} defaultValue 
   */
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  /**
   * Remove item
   * @param {string} key 
   */
  remove(key) {
    localStorage.removeItem(key);
  },

  /**
   * Clear all sensitive data
   */
  clearSensitive() {
    const sensitiveKeys = [
      'auth_token',
      'user_data',
      'csrf_token',
      'session_id',
    ];
    sensitiveKeys.forEach(key => localStorage.removeItem(key));
  },
};

/**
 * Input validators for forms
 */
export const validators = {
  required: (value) => ({
    isValid: !!value?.toString().trim(),
    message: 'هذا الحقل مطلوب',
  }),

  minLength: (min) => (value) => ({
    isValid: !value || value.length >= min,
    message: `الحد الأدنى ${min} أحرف`,
  }),

  maxLength: (max) => (value) => ({
    isValid: !value || value.length <= max,
    message: `الحد الأقصى ${max} أحرف`,
  }),

  email: (value) => ({
    isValid: !value || isValidEmail(value),
    message: 'بريد إلكتروني غير صالح',
  }),

  phone: (value) => ({
    isValid: !value || isValidSaudiPhone(value),
    message: 'رقم جوال غير صالح',
  }),

  numeric: (value) => ({
    isValid: !value || /^\d+$/.test(value),
    message: 'أرقام فقط',
  }),

  price: (value) => ({
    isValid: !value || /^\d+(\.\d{1,2})?$/.test(value),
    message: 'سعر غير صالح',
  }),
};

export default {
  sanitizeHTML,
  sanitizeObject,
  isValidEmail,
  isValidSaudiPhone,
  validatePassword,
  csrfManager,
  rateLimiter,
  secureStorage,
  validators,
};
