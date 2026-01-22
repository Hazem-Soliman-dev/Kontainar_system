/**
 * API Configuration Utility
 * Handles API base URL for both development and production environments
 */

/**
 * Get the API base URL based on environment
 * - In development: returns '/api' to use Vite proxy
 * - In production: returns full URL from env or default
 *
 * @returns {string} API base URL
 */
export const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';

  // If VITE_API_BASE_URL is explicitly set, use it
  if (envUrl) {
    // Remove trailing slash
    const normalized = envUrl.replace(/\/+$/, '');
    // Ensure it ends with /api if it's an absolute URL
    if (normalized.startsWith('http') || normalized.startsWith('https')) {
      return normalized.endsWith('/api') ? normalized : `${normalized}/api`;
    }
    return normalized || '/api';
  }

  // In development, use relative URL to leverage Vite proxy
  if (isDev) {
    return '/api';
  }

  // In production, try to detect from window.location
  if (typeof window !== 'undefined') {
    // If running on same domain, use relative URL
    // This works with api-proxy.php
    return '/api';
  }

  // Fallback
  return '/api';
};

/**
 * Default API base URL (for backward compatibility)
 */
export const API_BASE_URL = getApiBaseUrl();
