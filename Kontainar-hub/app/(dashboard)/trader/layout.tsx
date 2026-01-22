'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DashboardGate } from '@/components/dashboard/dashboard-gate';
import { useLanguage } from '@/components/providers/language-provider';
import { useSystemTokenStore } from '@/lib/store/system-token';

interface TraderLayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: '/trader/dashboard', label: 'dashboard', icon: '📊' },
  { href: '/trader/store', label: 'store', icon: '🏪' },
  { href: '/trader/orders', label: 'orders', icon: '📦' },
  { href: '/trader/inventory', label: 'inventory', icon: '📋' },
];

export default function TraderLayout({ children }: TraderLayoutProps) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const { token, storeId } = useSystemTokenStore();
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  
  // Authenticate with backend on mount
  useEffect(() => {
    const authenticateWithBackend = async () => {
      if (token) {
        setIsAuthenticating(false);
        return;
      }
      
      try {
        const response = await fetch('/api/system/auth', {
          method: 'POST',
        });
        const data = await response.json();
        
        if (data.success && data.data?.user) {
          const { setUser } = useSystemTokenStore.getState();
          setUser(data.data.user);
        }
      } catch (error) {
        console.error('Failed to authenticate with backend:', error);
      } finally {
        setIsAuthenticating(false);
      }
    };
    
    authenticateWithBackend();
  }, [token]);
  
  return (
    <DashboardGate requiredPlan="trader">
      <div className="flex min-h-screen bg-slate-950">
        {/* Sidebar */}
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-800 bg-slate-900/80 pt-16 backdrop-blur-sm">
          <div className="flex h-full flex-col px-3 py-4">
            {/* Store Badge */}
            {storeId && (
              <div className="mb-4 rounded-lg bg-emerald-900/30 px-3 py-2 text-sm">
                <span className="text-emerald-400">🏪 {t('trader.layout.storeAssigned')}</span>
              </div>
            )}
            
            {/* Navigation */}
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-400'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{t(`trader.nav.${item.label}`)}</span>
                  </Link>
                );
              })}
            </nav>
            
            {/* Footer */}
            <div className="border-t border-slate-800 pt-4">
              <Link
                href="/account"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
              >
                <span className="text-lg">⚙️</span>
                <span>{t('trader.nav.settings')}</span>
              </Link>
            </div>
          </div>
        </aside>
        
        {/* Main Content */}
        <main className="ml-64 flex-1 p-6 pt-20">
          {isAuthenticating ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-slate-400">{t('common.loading')}</div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </DashboardGate>
  );
}
