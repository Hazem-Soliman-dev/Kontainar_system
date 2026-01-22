/**
 * System API Client
 * 
 * Handles communication with the Laravel backend API
 * Injects authentication tokens and handles errors
 */

const SYSTEM_API_URL = process.env.MAIN_SYSTEM_URL || 'http://localhost:8000';

interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

interface FetchOptions extends RequestInit {
  token?: string;
}

/**
 * Make an authenticated request to the Laravel backend
 */
export async function systemFetch<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<ApiResponse<T>> {
  const { token, ...fetchOptions } = options;
  
  const url = `${SYSTEM_API_URL}/api${endpoint}`;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(options.headers || {}),
  };
  
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
      credentials: 'include',
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Request failed',
        error: data.error || `HTTP ${response.status}`,
      };
    }
    
    return data;
  } catch (error) {
    console.error('[SystemClient] Request failed:', error);
    return {
      success: false,
      message: 'Network error',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Authenticate with the Laravel backend using SSO token
 * Returns a Sanctum token for subsequent requests
 */
export async function authenticateWithSSO(ssoToken: string): Promise<{
  success: boolean;
  token?: string;
  user?: unknown;
  redirect?: string;
  error?: string;
}> {
  try {
    const response = await fetch(`${SYSTEM_API_URL}/api/auth/sso`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ sso_token: ssoToken }),
    });
    
    const data = await response.json();
    
    if (!response.ok || !data.success) {
      return {
        success: false,
        error: data.message || data.error || 'SSO authentication failed',
      };
    }
    
    return {
      success: true,
      token: data.data?.token,
      user: data.data?.user,
      redirect: data.data?.redirect,
    };
  } catch (error) {
    console.error('[SystemClient] SSO authentication failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'SSO authentication failed',
    };
  }
}

// API helpers for common endpoints
export const systemApi = {
  // Trader endpoints
  trader: {
    getMyStore: (token: string) => 
      systemFetch('/v1/sub-stores/my-store', { token }),
    
    getAvailableStores: (token: string) => 
      systemFetch('/v1/sub-stores/available-stores', { token }),
    
    requestStore: (token: string, storeId: string) => 
      systemFetch('/v1/sub-stores/request-store', {
        method: 'POST',
        token,
        body: JSON.stringify({ store_id: storeId }),
      }),
    
    getDashboardStats: (token: string, storeId: string) => 
      systemFetch(`/v1/sub-stores/${storeId}/dashboard-stats`, { token }),
    
    getOrders: (token: string, storeId: string, page = 1) => 
      systemFetch(`/v1/sub-stores/${storeId}/orders?page=${page}`, { token }),
    
    getProducts: (token: string, storeId: string) => 
      systemFetch(`/v1/sub-stores/${storeId}/products`, { token }),
  },
  
  // Supplier endpoints
  supplier: {
    getDashboardStats: (token: string) => 
      systemFetch('/v1/suppliers/dashboard-stats', { token }),
    
    getProducts: (token: string, page = 1) => 
      systemFetch(`/v1/supplier/products?page=${page}`, { token }),
    
    getProductStats: (token: string) => 
      systemFetch('/v1/supplier/products/stats', { token }),
    
    createProduct: (token: string, data: unknown) => 
      systemFetch('/v1/supplier/products', {
        method: 'POST',
        token,
        body: JSON.stringify(data),
      }),
    
    updateProduct: (token: string, productId: string, data: unknown) => 
      systemFetch(`/v1/supplier/products/${productId}`, {
        method: 'PUT',
        token,
        body: JSON.stringify(data),
      }),
    
    deleteProduct: (token: string, productId: string) => 
      systemFetch(`/v1/supplier/products/${productId}`, {
        method: 'DELETE',
        token,
      }),
    
    getOrders: (token: string, page = 1) => 
      systemFetch(`/v1/supplier/orders?page=${page}`, { token }),
    
    getOrderStats: (token: string) => 
      systemFetch('/v1/supplier/orders/stats', { token }),
  },
};
