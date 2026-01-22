/**
 * Cart API Service
 * Connects frontend to backend cart endpoints
 */

const API_BASE =
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

// Get session ID from localStorage or generate new one
const getSessionId = () => {
  let sessionId = localStorage.getItem('cart_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === 'x' ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
    localStorage.setItem('cart_session_id', sessionId);
  }
  return sessionId;
};

// Get auth token if logged in
const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  const headers = {
    'Content-Type': 'application/json',
    'X-Session-Id': getSessionId(),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const cartAPI = {
  /**
   * Get cart contents
   */
  async getCart() {
    try {
      const response = await fetch(`${API_BASE}/v1/cart`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch cart');
      }

      return response.json();
    } catch (error) {
      console.error('Cart API Error:', error);
      // Fallback to localStorage
      return this.getLocalCart();
    }
  },

  /**
   * Add item to cart
   */
  async addItem(productId, quantity = 1) {
    try {
      const response = await fetch(`${API_BASE}/v1/cart`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ product_id: productId, quantity }),
      });

      if (!response.ok) {
        throw new Error('Failed to add item');
      }

      const data = await response.json();

      // Update session ID if returned
      if (data.session_id) {
        localStorage.setItem('cart_session_id', data.session_id);
      }

      return data;
    } catch (error) {
      console.error('Cart API Error:', error);
      // Fallback to localStorage
      return this.addLocalItem(productId, quantity);
    }
  },

  /**
   * Update item quantity
   */
  async updateQuantity(productId, quantity) {
    try {
      const response = await fetch(`${API_BASE}/v1/cart/${productId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ quantity }),
      });

      if (!response.ok) {
        throw new Error('Failed to update quantity');
      }

      return response.json();
    } catch (error) {
      console.error('Cart API Error:', error);
      return null;
    }
  },

  /**
   * Remove item from cart
   */
  async removeItem(productId) {
    try {
      const response = await fetch(`${API_BASE}/v1/cart/${productId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to remove item');
      }

      return response.json();
    } catch (error) {
      console.error('Cart API Error:', error);
      return null;
    }
  },

  /**
   * Clear cart
   */
  async clearCart() {
    try {
      const response = await fetch(`${API_BASE}/v1/cart`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to clear cart');
      }

      return response.json();
    } catch (error) {
      console.error('Cart API Error:', error);
      return null;
    }
  },

  /**
   * Merge guest cart after login
   */
  async mergeCart() {
    const token = localStorage.getItem('auth_token');
    if (!token) return null;

    try {
      const response = await fetch(`${API_BASE}/v1/cart/merge`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to merge cart');
      }

      return response.json();
    } catch (error) {
      console.error('Cart API Error:', error);
      return null;
    }
  },

  // LocalStorage fallback methods
  getLocalCart() {
    const items = JSON.parse(localStorage.getItem('cartItems') || '[]');
    const subtotal = items.reduce(
      (sum, item) => sum + (parseFloat(item.price) || 0) * item.quantity,
      0,
    );
    return {
      items,
      subtotal,
      item_count: items.reduce((sum, item) => sum + item.quantity, 0),
    };
  },

  addLocalItem(product, quantity = 1) {
    const items = JSON.parse(localStorage.getItem('cartItems') || '[]');
    const existingIndex = items.findIndex((item) => item.id === product.id);

    if (existingIndex >= 0) {
      items[existingIndex].quantity += quantity;
    } else {
      // Store minimal data
      items.push({
        id: product.id,
        name: product.name?.ar || product.name?.en || product.name || '',
        price: product.price,
        image:
          product.image ||
          product.main_image?.url ||
          product.main_image ||
          '/images/placeholder-product.png',
        quantity,
        // Add other necessary fields if needed
      });
    }

    try {
      localStorage.setItem('cartItems', JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save local cart:', error);
    }
    return this.getLocalCart();
  },
};

export default cartAPI;
