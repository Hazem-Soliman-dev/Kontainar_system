/**
 * System Token Store
 * 
 * Manages the Laravel backend Sanctum token for authenticated API calls
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SystemTokenState {
  token: string | null;
  user: SystemUser | null;
  storeId: string | null;
  setToken: (token: string) => void;
  setUser: (user: SystemUser) => void;
  setStoreId: (storeId: string | null) => void;
  clearToken: () => void;
}

export interface SystemUser {
  id: number;
  email: string;
  name: string;
  role: 'trader' | 'supplier' | 'admin' | 'super_admin';
  hub_user_id: string;
  is_main_store_admin?: boolean;
}

export const useSystemTokenStore = create<SystemTokenState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      storeId: null,
      
      setToken: (token: string) => set({ token }),
      
      setUser: (user: SystemUser) => set({ user }),
      
      setStoreId: (storeId: string | null) => set({ storeId }),
      
      clearToken: () => set({ token: null, user: null, storeId: null }),
    }),
    {
      name: 'system-token-storage',
      partialize: (state) => ({ 
        token: state.token,
        user: state.user,
        storeId: state.storeId,
      }),
    }
  )
);

/**
 * Get the current system token (for use outside of React components)
 */
export function getSystemToken(): string | null {
  return useSystemTokenStore.getState().token;
}

/**
 * Check if user is authenticated with the backend system
 */
export function isSystemAuthenticated(): boolean {
  return useSystemTokenStore.getState().token !== null;
}
