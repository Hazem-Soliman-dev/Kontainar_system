/**
 * Customer API Service
 * Profile, Orders, Addresses, Checkout
 */

const API_BASE =
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    throw new Error('Authentication required');
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

export const customerAPI = {
  // ============= Profile =============

  /**
   * Get customer profile
   */
  async getProfile() {
    const response = await fetch(`${API_BASE}/v1/customer/profile`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }

    return response.json();
  },

  /**
   * Update profile
   */
  async updateProfile(data) {
    const response = await fetch(`${API_BASE}/v1/customer/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update profile');
    }

    return response.json();
  },

  /**
   * Update password
   */
  async updatePassword(currentPassword, newPassword, confirmPassword) {
    const response = await fetch(`${API_BASE}/v1/customer/password`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update password');
    }

    return response.json();
  },

  /**
   * Get dashboard summary
   */
  async getDashboard() {
    const response = await fetch(`${API_BASE}/v1/customer/dashboard`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch dashboard');
    }

    return response.json();
  },

  // ============= Orders =============

  /**
   * Get order history
   */
  async getOrders(params = {}) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE}/v1/customer/orders?${query}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch orders');
    }

    return response.json();
  },

  /**
   * Get order details
   */
  async getOrder(orderId) {
    const response = await fetch(`${API_BASE}/v1/customer/orders/${orderId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch order');
    }

    return response.json();
  },

  /**
   * Cancel order
   */
  async cancelOrder(orderId) {
    const response = await fetch(`${API_BASE}/v1/customer/orders/${orderId}/cancel`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to cancel order');
    }

    return response.json();
  },

  /**
   * Track order (public)
   */
  async trackOrder(orderNumber, email) {
    const response = await fetch(`${API_BASE}/v1/orders/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_number: orderNumber, email }),
    });

    if (!response.ok) {
      throw new Error('Order not found');
    }

    return response.json();
  },

  // ============= Addresses =============

  /**
   * Get addresses
   */
  async getAddresses() {
    const response = await fetch(`${API_BASE}/v1/customer/addresses`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch addresses');
    }

    return response.json();
  },

  /**
   * Create address
   */
  async createAddress(data) {
    const response = await fetch(`${API_BASE}/v1/customer/addresses`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create address');
    }

    return response.json();
  },

  /**
   * Update address
   */
  async updateAddress(addressId, data) {
    const response = await fetch(`${API_BASE}/v1/customer/addresses/${addressId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update address');
    }

    return response.json();
  },

  /**
   * Delete address
   */
  async deleteAddress(addressId) {
    const response = await fetch(`${API_BASE}/v1/customer/addresses/${addressId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete address');
    }

    return response.json();
  },

  /**
   * Set default address
   */
  async setDefaultAddress(addressId) {
    const response = await fetch(`${API_BASE}/v1/customer/addresses/${addressId}/default`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to set default address');
    }

    return response.json();
  },

  // ============= Checkout =============

  /**
   * Create order (checkout)
   */
  async checkout(data) {
    const response = await fetch(`${API_BASE}/v1/checkout`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Checkout failed');
    }

    return response.json();
  },

  /**
   * Check coupon validity
   */
  async checkCoupon(code) {
    const response = await fetch(`${API_BASE}/v1/cart/validate-coupon`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Coupon invalid');
    }

    return response.json();
  },
};

export default customerAPI;
