/**
 * Wishlist API Service
 * Connects frontend to backend wishlist endpoints
 */

const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    throw new Error('Authentication required');
  }
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

export const wishlistAPI = {
  /**
   * Get user's wishlist
   */
  async getWishlist() {
    try {
      const response = await fetch(`${API_BASE}/v1/wishlist`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch wishlist');
      }
      
      return response.json();
    } catch (error) {
      console.error('Wishlist API Error:', error);
      // Fallback to localStorage
      return this.getLocalWishlist();
    }
  },

  /**
   * Add product to wishlist
   */
  async addItem(productId) {
    try {
      const response = await fetch(`${API_BASE}/v1/wishlist`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ product_id: productId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to add to wishlist');
      }
      
      return response.json();
    } catch (error) {
      console.error('Wishlist API Error:', error);
      return null;
    }
  },

  /**
   * Toggle product in wishlist
   */
  async toggleItem(productId) {
    try {
      const response = await fetch(`${API_BASE}/v1/wishlist/toggle`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ product_id: productId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to toggle wishlist');
      }
      
      return response.json();
    } catch (error) {
      console.error('Wishlist API Error:', error);
      return null;
    }
  },

  /**
   * Check if products are in wishlist
   */
  async checkItems(productIds) {
    try {
      const response = await fetch(`${API_BASE}/v1/wishlist/check`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ product_ids: productIds }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to check wishlist');
      }
      
      return response.json();
    } catch (error) {
      console.error('Wishlist API Error:', error);
      return { in_wishlist: [] };
    }
  },

  /**
   * Remove product from wishlist
   */
  async removeItem(productId) {
    try {
      const response = await fetch(`${API_BASE}/v1/wishlist/${productId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to remove from wishlist');
      }
      
      return response.json();
    } catch (error) {
      console.error('Wishlist API Error:', error);
      return null;
    }
  },

  /**
   * Clear wishlist
   */
  async clearWishlist() {
    try {
      const response = await fetch(`${API_BASE}/v1/wishlist`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to clear wishlist');
      }
      
      return response.json();
    } catch (error) {
      console.error('Wishlist API Error:', error);
      return null;
    }
  },

  // LocalStorage fallback
  getLocalWishlist() {
    const items = JSON.parse(localStorage.getItem('wishlist') || '[]');
    return {
      wishlist: items,
      count: items.length,
    };
  },
};

export default wishlistAPI;
