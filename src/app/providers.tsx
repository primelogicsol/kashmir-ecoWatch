'use client';

import dynamic from 'next/dynamic';
import { GlobalFilterProvider } from '@/context/GlobalFilterContext';
import { AuthProvider } from '@/context/AuthContext';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), {
  ssr: false,
});

/**
 * Wraps the app in AuthProvider and GlobalFilterProvider so that any page can consume
 * useAuth() and useGlobalFilter(). The global AuthModal is rendered here.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <GlobalFilterProvider>
        {children}
        <AuthModal />
      </GlobalFilterProvider>
    </AuthProvider>
  );
}
