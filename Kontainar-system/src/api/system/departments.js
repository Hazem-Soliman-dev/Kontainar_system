// API Service for Departments

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('auth_token') || '';
};

// API request helper
const apiRequest = async (url, options = {}) => {
  const token = getAuthToken();

  const headers = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Handle Content-Type
  // If sending FormData, delete Content-Type to let browser set boundary
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  } else if (!headers['Content-Type']) {
    // Default to JSON
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: 'حدث خطأ في الاتصال بالخادم' };
    }

    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      throw new Error('غير مصرح - يرجى تسجيل الدخول مرة أخرى');
    }

    if (response.status === 422 && errorData.errors) {
      const errorMessages = Object.values(errorData.errors).flat().join(', ');
      throw new Error(errorMessages || 'خطأ في التحقق من البيانات');
    }

    if (response.status === 500) {
      throw new Error(errorData.message || errorData.error || 'حدث خطأ في الخادم');
    }

    throw new Error(errorData.message || errorData.error || 'حدث خطأ في الاتصال بالخادم');
  }

  return response.json();
};

// Departments API
export const departmentsAPI = {
  // Get all departments
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        queryParams.append(key, params[key]);
      }
    });
    const queryString = queryParams.toString();
    return apiRequest(`/v1/system/departments${queryString ? `?${queryString}` : ''}`);
  },

  // Get department by ID
  getById: async (id) => {
    return apiRequest(`/v1/system/departments/${id}`);
  },

  // Create department
  create: async (departmentData) => {
    const isFormData = departmentData instanceof FormData;
    return apiRequest('/v1/system/departments', {
      method: 'POST',
      body: isFormData ? departmentData : JSON.stringify(departmentData),
    });
  },

  // Update department
  update: async (id, departmentData) => {
    const isFormData = departmentData instanceof FormData;
    return apiRequest(`/v1/system/departments/${id}`, {
      method: isFormData ? 'POST' : 'PUT',
      body: isFormData ? departmentData : JSON.stringify(departmentData),
    });
  },

  // Delete department
  delete: async (id) => {
    return apiRequest(`/v1/system/departments/${id}`, {
      method: 'DELETE',
    });
  },

  // Get main departments
  getMain: async () => {
    return apiRequest('/v1/system/departments/main');
  },

  // Get sub departments
  getSub: async () => {
    return apiRequest('/v1/system/departments/sub');
  },

  // Get departments by store type
  getByStoreType: async (storeTypeId) => {
    return apiRequest(`/v1/system/departments/by-store-type/${storeTypeId}`);
  },
};

export default departmentsAPI;
