import { useState, useEffect, useCallback } from "react";
import { authAPI } from "@/services/api";

/**
 * Custom hook for authentication management
 * Handles login, logout, registration, and auth state
 */
export function useAuth() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token");
    if (storedToken) {
      setToken(storedToken);
      // Fetch user profile
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.getProfile();
      setUser(response.data || response.user || response);
      setError(null);
    } catch (err) {
      console.error("Error fetching profile:", err);
      const errorMessage =
        err.userMessage ||
        err.message ||
        "Unable to load your profile. Please log in again.";
      setError(errorMessage);
      // If token is invalid, clear it
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.login(credentials);

      const authToken = response.token;
      const userData = response.user || response.data;

      setToken(authToken);
      setUser(userData);

      return { success: true, user: userData };
    } catch (err) {
      console.error("Login error:", err);
      const errorMessage =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        "Unable to log you in. Please check your credentials and try again.";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.register(userData);

      const authToken = response.token;
      const user = response.user || response.data;

      setToken(authToken);
      setUser(user);

      return { success: true, user };
    } catch (err) {
      console.error("Registration error:", err);
      const errorMessage =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        "Unable to create your account. Please try again later.";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async () => {
    try {
      if (token) {
        await authAPI.logout();
      }
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setToken(null);
      setUser(null);
      setError(null);
      localStorage.removeItem("auth_token");
    }
  }, [token]);

  const isAuthenticated = !!token && !!user;

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    refetchProfile: fetchProfile,
  };
}
