'use client';

import { useAuth } from '@/context/AuthContext';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { ReactNode } from 'react';

export function AppLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  
  // Only show Sidebar and Navbar if user is authenticated
  if (!user) {
    return <>{children}</>;
  }

  return (
    <>
      <Sidebar />
      <Navbar />
      <main className="md:ml-64 mt-16">
        {children}
      </main>
    </>
  );
}
