/**
 * SSO Token Handler
 * Handles SSO token from Hub System and exchanges it for session token
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

/**
 * Check for SSO token in URL and handle authentication
 * @returns {Promise<boolean>} True if SSO token was found and processed
 */
export async function handleSSOToken() {
  const urlParams = new URLSearchParams(window.location.search);
  const ssoToken = urlParams.get('token');

  if (!ssoToken) {
    return false;
  }

  try {
    // Call backend SSO endpoint to verify token and create session
    // The backend will handle the SSO and redirect, or return JSON with token
    const response = await fetch(`${API_BASE_URL}/auth/sso`, {
      method: 'POST',
      credentials: 'include', // Include cookies for session
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest', // Indicate this is an AJAX request
      },
      body: JSON.stringify({ sso_token: ssoToken }),
    });

    // Check if response is JSON (API response) or redirect
    const contentType = response.headers.get('content-type');

    if (contentType && contentType.includes('application/json')) {
      // Backend returned JSON with token
      const data = await response.json();

      if (data.success && data.token) {
        // Store token in localStorage
        localStorage.setItem('auth_token', data.token);
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }

        // Remove token from URL
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);

        // Reload to update app state
        window.location.reload();
        return true;
      } else {
        // SSO authentication failed
        // Remove token from URL
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
        return false;
      }
    } else {
      // Backend redirected (likely to dashboard after successful SSO)
      // Follow the redirect
      if (response.redirected || (response.status >= 300 && response.status < 400)) {
        const redirectUrl = response.headers.get('Location') || response.url;
        if (redirectUrl) {
          window.location.href = redirectUrl;
          return true;
        }
      }

      // If we get here, something went wrong
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
      return false;
    }
  } catch {
    // Error handling SSO token
    // Remove token from URL on error
    const newUrl = window.location.pathname;
    window.history.replaceState({}, '', newUrl);
    return false;
  }
}

/**
 * Initialize SSO handler - call this on app load
 */
export function initSSOHandler() {
  // Check for SSO token immediately
  handleSSOToken();
}
