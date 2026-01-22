import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const API_URL =
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

const SubStoreContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useSubStore = () => {
  const context = useContext(SubStoreContext);
  if (!context) {
    throw new Error('useSubStore must be used within a SubStoreProvider');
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

export const SubStoreProvider = ({ children /* eslint-disable-line react/prop-types */ }) => {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const [selectedStore, setSelectedStore] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch dashboard stats for the store
  const fetchDashboardStats = useCallback(async (id, token) => {
    try {
      const statsData = await fetchWithAuth(
        `${API_URL}/v1/sub-stores/${id}/dashboard-stats`,
        token,
      );
      if (statsData.success && statsData.data) {
        setDashboardStats(statsData.data);
        return statsData.data;
      }
    } catch {
      // Error fetching dashboard stats
    }
    return null;
  }, []);

  useEffect(() => {
    const fetchStore = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setLoading(false);
        setError('Not authenticated');
        return;
      }

      if (storeId) {
        try {
          setLoading(true);
          setError(null);

          // Fetch the specific sub-store from API
          const data = await fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${storeId}`, token);

          if (data.success || data.data) {
            const store = data.data || data;

            // Also fetch dashboard stats
            const stats = await fetchDashboardStats(storeId, token);

            // Transform and merge store data with stats
            const transformedStore = transformStoreData(store, stats?.stats);
            setSelectedStore(transformedStore);
            localStorage.setItem('selectedSubStore', JSON.stringify(store));
          } else {
            setError('Store not found');
          }
        } catch (err) {
          // Fallback to localStorage if API fails
          const storedStore = localStorage.getItem('selectedSubStore');
          if (storedStore) {
            try {
              const parsedStore = JSON.parse(storedStore);
              if (parsedStore.id === parseInt(storeId)) {
                setSelectedStore(transformStoreData(parsedStore, null));
              } else {
                setError('Store not found');
              }
            } catch {
              setError('Store not found');
            }
          } else {
            setError(err.message || 'Failed to load store');
          }
        } finally {
          setLoading(false);
        }
      } else {
        // No storeId - check if we should fetch trader's assigned store
        try {
          const data = await fetchWithAuth(`${API_URL}/v1/sub-stores/my-store`, token);

          if (data.data) {
            const store = data.data;
            setSelectedStore(transformStoreData(store, null));
            localStorage.setItem('selectedSubStore', JSON.stringify(store));
            // Redirect to the store dashboard
            navigate(`/sub-stores/${store.id}/dashboard`);
          }
        } catch {
          // No assigned store or fetch failed
        }
        setLoading(false);
      }
    };

    fetchStore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId, fetchDashboardStats]);

  // Transform API data to match expected format, merging with stats
  const transformStoreData = (apiStore, stats = null) => {
    return {
      id: apiStore.id,
      name: apiStore.name,
      name_en: apiStore.name_en,
      domain: `${apiStore.code}.kontainar.com`,
      status: apiStore.status,
      ownerName: apiStore.trader?.name || 'N/A',
      ownerEmail: apiStore.trader?.email || 'N/A',
      code: apiStore.code,
      description: apiStore.description,
      description_en: apiStore.description_en,
      hub_trader_id: apiStore.hub_trader_id,
      assignment_status: apiStore.assignment_status,
      assigned_at: apiStore.assigned_at,
      tags: [],
      settings: apiStore.settings || {},
      // Performance data from dashboard stats API
      gmv: stats?.gmv || stats?.total_revenue || 0,
      orders: stats?.total_orders || 0,
      rating: stats?.rating || null,
      onTimePercentage: stats?.on_time_percentage || null,
      totalProducts: stats?.total_products || 0,
      totalCustomers: stats?.total_customers || 0,
      totalRevenue: stats?.total_revenue || 0,
      monthlyRevenue: stats?.monthly_revenue || 0,
      pendingOrders: stats?.pending_orders || 0,
      processingOrders: stats?.processing_orders || 0,
      completedOrders: stats?.completed_orders || 0,
      avgOrderValue: stats?.avg_order_value || 0,
      returnRate: stats?.return_rate || 0,
      refundRate: stats?.refund_rate || 0,
    };
  };

  const updateStore = (store) => {
    setSelectedStore(store);
    if (store) {
      localStorage.setItem('selectedSubStore', JSON.stringify(store));
    } else {
      localStorage.removeItem('selectedSubStore');
    }
  };

  const refreshStore = async () => {
    if (storeId) {
      const token = localStorage.getItem('token');
      try {
        // Fetch store data
        const data = await fetchWithAuth(`${API_URL}/v1/main-store/sub-stores/${storeId}`, token);
        // Fetch dashboard stats
        const stats = await fetchDashboardStats(storeId, token);

        if (data.data) {
          setSelectedStore(transformStoreData(data.data, stats?.stats));
        }
      } catch {
        // Error refreshing store
      }
    }
  };

  const value = {
    selectedStore,
    dashboardStats,
    storeId: storeId ? parseInt(storeId) : null,
    loading,
    error,
    updateStore,
    refreshStore,
    fetchDashboardStats,
  };

  return <SubStoreContext.Provider value={value}>{children}</SubStoreContext.Provider>;
};
