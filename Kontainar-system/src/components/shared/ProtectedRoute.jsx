import PropTypes from 'prop-types';
import { Navigate, Outlet } from 'react-router-dom';
import { useState, useEffect } from 'react';
import authAPI from '../../api/auth.js';

/**
 * ProtectedRoute Component
 *
 * Protects routes that require authentication.
 * Redirects to login if user is not authenticated.
 * Works with React Router v6 Outlet pattern.
 *
 * @param {string} requiredRole - Optional role requirement (e.g., 'admin')
 */
const ProtectedRoute = ({ requiredRole = null }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(authAPI.isAuthenticated());
  const [user, setUser] = useState(authAPI.getStoredUser());

  // Listen for auth changes (logout) to redirect immediately
  useEffect(() => {
    const handleAuthLogout = () => {
      setIsAuthenticated(false);
      setUser(null);
    };

    const handleStorageChange = (e) => {
      if (e.key === 'auth_token' || e.key === 'user') {
        const currentAuth = authAPI.isAuthenticated();
        const currentUser = authAPI.getStoredUser();
        setIsAuthenticated(currentAuth);
        setUser(currentUser);
      }
    };

    window.addEventListener('auth:logout', handleAuthLogout);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  // If role is required, check if user has the required role
  // super_admin can access admin routes
  if (requiredRole) {
    if (requiredRole === 'admin' && (user?.role === 'admin' || user?.role === 'super_admin')) {
      // Allow both admin and super_admin for admin routes
    } else if (user?.role !== requiredRole) {
      // Redirect to home if user doesn't have required role
      return <Navigate to="/" replace />;
    }
  }

  // User is authenticated (and has required role if specified)
  // Render child routes using Outlet
  return <Outlet />;
};

ProtectedRoute.propTypes = {
  requiredRole: PropTypes.string,
};

export default ProtectedRoute;
