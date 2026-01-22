import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

const SupplierContext = createContext(null);

export const useSupplier = () => {
  const context = useContext(SupplierContext);
  if (!context) {
    throw new Error('useSupplier must be used within a SupplierProvider');
  }
  return context;
};

// Helper function for authenticated API calls
const fetchWithAuth = async (url, token, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  return response.json();
};

export const SupplierProvider = ({ children }) => {
  const { supplierId } = useParams();
  const navigate = useNavigate();
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch supplier data and stats
  useEffect(() => {
    const fetchSupplierData = async () => {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');

      if (!token) {
        setLoading(false);
        setError('Not authenticated');
        return;
      }

      if (supplierId) {
        try {
          setLoading(true);
          setError(null);

          // For suppliers, we use the user ID as supplier ID (based on SSO flow)
          // Fetch dashboard stats from API
          const statsData = await fetchWithAuth(
            `${API_URL}/v1/suppliers/${supplierId}/dashboard-stats`,
            token,
          );

          if (statsData.success && statsData.data) {
            const stats = statsData.data.stats;

            // Build supplier object from stats and user data
            const supplier = {
              id: parseInt(supplierId),
              name: user.name || 'Supplier',
              email: user.email,
              companyName: user.name || 'Your Company',
              status: 'active',
              supplierType: 'wholesaler',
              contactPerson: user.name || 'Contact',
              phone: user.phone || 'N/A',
              rating: stats.rating || 4.5,
              onTimeDelivery: stats.on_time_delivery || 95,
              responseTime: stats.response_time || 2,
              totalOrders: stats.total_orders || 0,
              totalValue: stats.total_revenue || 0,
              products: { length: stats.total_products || 0 },
              pendingOrders: stats.pending_orders || 0,
              processingOrders: stats.processing_orders || 0,
              completedOrders: stats.completed_orders || 0,
              avgOrderValue: stats.avg_order_value || 0,
              tags: [],
            };

            setSelectedSupplier(supplier);
            setDashboardStats(statsData.data);
            localStorage.setItem('selectedSupplier', JSON.stringify(supplier));
          } else {
            // Fallback to basic supplier info from user
            const supplier = {
              id: parseInt(supplierId),
              name: user.name || 'Supplier',
              email: user.email,
              companyName: user.name || 'Your Company',
              status: 'active',
              supplierType: 'wholesaler',
              contactPerson: user.name || 'Contact',
              phone: 'N/A',
              rating: 4.5,
              onTimeDelivery: 95,
              responseTime: 2,
              totalOrders: 0,
              totalValue: 0,
              products: { length: 0 },
              tags: [],
            };
            setSelectedSupplier(supplier);
          }
        } catch (err) {
          console.error('Error fetching supplier data:', err);
          setError(err.message || 'Failed to load supplier data');

          // Fallback to localStorage
          const storedSupplier = localStorage.getItem('selectedSupplier');
          if (storedSupplier) {
            try {
              setSelectedSupplier(JSON.parse(storedSupplier));
            } catch (e) {
              console.error('Error parsing stored supplier:', e);
            }
          }
        } finally {
          setLoading(false);
        }
      } else {
        // No supplierId - redirect to supplier selection or use user ID
        if (user.role === 'supplier') {
          // Use user ID as supplier ID
          navigate(`/suppliers/${user.id}/dashboard`);
        }
        setLoading(false);
      }
    };

    fetchSupplierData();
  }, [supplierId]);

  // Refresh dashboard stats
  const refreshStats = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token || !supplierId) return;

    try {
      const statsData = await fetchWithAuth(
        `${API_URL}/v1/suppliers/${supplierId}/dashboard-stats`,
        token,
      );
      if (statsData.success && statsData.data) {
        setDashboardStats(statsData.data);
      }
    } catch (err) {
      console.error('Error refreshing stats:', err);
    }
  }, [supplierId]);

  const value = {
    selectedSupplier,
    setSelectedSupplier,
    dashboardStats,
    loading,
    error,
    refreshStats,
  };

  return <SupplierContext.Provider value={value}>{children}</SupplierContext.Provider>;
};

export default SupplierContext;
