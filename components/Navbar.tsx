'use client';

import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';
import { User } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const { user } = useAuth();
  const pathname = usePathname();

  if (pathname === '/login' || pathname === '/register') {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-card border-b border-border md:ml-64 z-40">
      <div className="h-full px-4 md:px-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">PT. Hijau Surya Biotechindo</h2>
          <p className="text-xs text-muted-foreground">Sistem Penggajian</p>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg">
            <User size={18} className="text-muted-foreground" />
            <span className="text-sm font-medium text-foreground capitalize">{user?.username}</span>
            <span className="text-xs text-muted-foreground">({user?.role})</span>
          </div>
        </div>
      </div>
    </header>
  );
}
