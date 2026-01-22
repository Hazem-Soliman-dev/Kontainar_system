import axios from "axios";

// Create axios instance with base URL
// Using relative path '/api' to point to Next.js API routes on the same host
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if exists
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper function to extract user-friendly error message
const getErrorMessage = (error) => {
  // If backend returns a user-friendly message, use it
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  // Handle validation errors
  if (error.response?.data?.errors) {
    const errors = error.response.data.errors;
    const firstError = Object.values(errors)[0];
    if (Array.isArray(firstError) && firstError.length > 0) {
      return firstError[0];
    }
    if (typeof firstError === "string") {
      return firstError;
    }
  }

  // Handle error object that might be empty or have error property
  if (error.response?.data && typeof error.response.data === "object") {
    if (error.response.data.error) {
      return error.response.data.error;
    }
    // If it's an empty object, we'll fall through to status-based messages
  }

  // Handle specific HTTP status codes
  const status = error.response?.status;
  switch (status) {
    case 400:
      return "Invalid request. Please check your input and try again.";
    case 401:
      return "You must be logged in to perform this action.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "The requested resource could not be found.";
    case 409:
      return "This action conflicts with the current state. Please refresh and try again.";
    case 422:
      return "Please check your input and try again.";
    case 429:
      return "Too many requests. Please wait a moment and try again.";
    case 500:
      return "Server error. Please try again later.";
    case 503:
      return "Service temporarily unavailable. Please try again later.";
    default:
      if (error.code === "NETWORK_ERROR" || error.message === "Network Error") {
        return "Unable to connect to the server. Please check your internet connection and try again.";
      }
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        return "Request timed out. Please try again.";
      }
      return error.message || "An unexpected error occurred. Please try again.";
  }
};

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // If the response follows our standardized Next.js API format, unwrap it
    if (response.data && response.data.success === true && response.data.data !== undefined) {
      // Preserve other top-level properties (like pagination) if they exist
      if (response.data.current_page !== undefined) {
        return {
          ...response.data, // includes current_page, last_page, etc.
          data: response.data.data
        };
      }
      return response.data.data;
    }
    return response;
  },
  (error) => {
    // Extract user-friendly error message
    const userMessage = getErrorMessage(error);

    // Enhance error object with user-friendly message
    error.userMessage = userMessage;

    // Handle unauthorized - clear token and redirect
    if (error.response?.status === 401) {
      localStorage.removeItem("auth_token");
      // Optionally redirect to login page
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/login")
      ) {
        // Don't redirect automatically, let components handle it
      }
    }

    // Log error for debugging (only in development)
    if (process.env.NODE_ENV === "development") {
      const errorDetails = {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        message: userMessage,
        originalError: error.response?.data || error.message || error,
        fullError: error,
      };
      console.error("API Error:", errorDetails);
    }

    return Promise.reject(error);
  }
);

// Product API
export const productAPI = {
  // Get all products with optional filters
  getAll: async (params = {}) => {
    try {
      return await api.get("/products", { params });
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to load products. Please try again later.",
      };
    }
  },

  // Get single product by ID
  getById: async (id) => {
    try {
      return await api.get(`/products/${id}`);
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to load product details. Please try again later.",
      };
    }
  },

  // Search products
  search: async (query, params = {}) => {
    try {
      return await api.get("/products", {
        params: { search: query, ...params },
      });
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to search products. Please try again later.",
      };
    }
  },

  // Filter by category
  getByCategory: async (category, params = {}) => {
    try {
      return await api.get("/products", {
        params: { category, ...params },
      });
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to load products. Please try again later.",
      };
    }
  },
};

// Category API
export const categoryAPI = {
  // Get all categories
  getAll: async () => {
    return await api.get("/categories");
  },

  // Get single category by ID
  getById: async (id) => {
    return await api.get(`/categories/${id}`);
  },
};

// Auth API
export const authAPI = {
  // Register new user
  register: async (userData) => {
    try {
      const data = await api.post("/auth/register", userData);
      if (data.token) {
        localStorage.setItem("auth_token", data.token);
      }
      return data;
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to create your account. Please try again later.",
      };
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const data = await api.post("/auth/login", credentials);
      if (data.token) {
        localStorage.setItem("auth_token", data.token);
      }
      return data;
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to log you in. Please check your credentials and try again.",
      };
    }
  },

  // Logout user
  logout: async () => {
    try {
      const data = await api.post("/auth/logout");
      localStorage.removeItem("auth_token");
      return data;
    } catch (error) {
      // Even if logout fails, clear local token
      localStorage.removeItem("auth_token");
      throw {
        ...error,
        message:
          error.userMessage || "Logged out locally, but server logout failed.",
      };
    }
  },

  // Get user profile
  getProfile: async () => {
    try {
      return await api.get("/auth/profile");
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to load your profile. Please try again later.",
      };
    }
  },

  // Update user profile
  updateProfile: async (profileData) => {
    try {
      return await api.put("/auth/profile", profileData);
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to update your profile. Please try again later.",
      };
    }
  },

  // Change password
  changePassword: async (passwordData) => {
    try {
      return await api.put("/auth/password", passwordData);
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to change your password. Please try again later.",
      };
    }
  },
};

// Cart API
export const cartAPI = {
  // Get cart
  get: async () => {
    try {
      return await api.get("/cart");
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to load your cart. Please try again later.",
      };
    }
  },

  // Add item to cart
  addItem: async (itemData) => {
    try {
      return await api.post("/cart", itemData);
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to add item to cart. Please try again later.",
      };
    }
  },

  // Update cart item
  updateItem: async (itemId, quantity) => {
    try {
      return await api.put(`/cart/${itemId}`, { quantity });
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to update cart item. Please try again later.",
      };
    }
  },

  // Remove item from cart
  removeItem: async (itemId) => {
    try {
      return await api.delete(`/cart/${itemId}`);
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to remove item from cart. Please try again later.",
      };
    }
  },

  // Clear cart
  clear: async () => {
    try {
      return await api.delete("/cart");
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to clear your cart. Please try again later.",
      };
    }
  },
};

// Order API
export const orderAPI = {
  // Get user orders
  getAll: async (params = {}) => {
    try {
      return await api.get("/orders", { params });
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to load your orders. Please try again later.",
      };
    }
  },

  // Get single order
  getById: async (id) => {
    try {
      return await api.get(`/orders/${id}`);
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to load order details. Please try again later.",
      };
    }
  },

  // Create order
  create: async (orderData) => {
    try {
      return await api.post("/orders", orderData);
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to place your order. Please try again later.",
      };
    }
  },
};

// Wishlist API
export const wishlistAPI = {
  // Get wishlist
  getAll: async () => {
    try {
      return await api.get("/wishlist");
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to load your wishlist. Please try again later.",
      };
    }
  },

  // Add to wishlist
  add: async (productId) => {
    try {
      return await api.post("/wishlist", { product_id: productId });
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to add product to wishlist. Please try again later.",
      };
    }
  },

  // Remove from wishlist
  remove: async (productId) => {
    try {
      return await api.delete(`/wishlist/${productId}`);
    } catch (error) {
      throw {
        ...error,
        message:
          error.userMessage ||
          "Unable to remove product from wishlist. Please try again later.",
      };
    }
  },
};

// Address API
export const addressAPI = {
  // Get all addresses
  getAll: async () => {
    return await api.get("/addresses");
  },

  // Create new address
  create: async (addressData) => {
    return await api.post("/addresses", addressData);
  },

  // Update address
  update: async (id, addressData) => {
    return await api.put(`/addresses/${id}`, addressData);
  },

  // Delete address
  delete: async (id) => {
    return await api.delete(`/addresses/${id}`);
  },

  // Set default address
  setDefault: async (id) => {
    const response = await api.put(`/addresses/${id}/set-default`);
    return response.data;
  },
};

export default api;
