'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types/user';
import { authStorage, userStorage, initializeDefaultAdmin } from '@/lib/storage';
import { createUser } from '@/lib/generators';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  register: (username: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize default admin
    initializeDefaultAdmin();
    
    // Check if user is already logged in
    const currentUser = authStorage.getCurrentUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const foundUser = userStorage.findByUsername(username);
      
      if (!foundUser || foundUser.password !== password) {
        throw new Error('Invalid username or password');
      }
      
      authStorage.setCurrentUser(foundUser);
      setUser(foundUser);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authStorage.setCurrentUser(null);
    setUser(null);
  };

  const register = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const existingUser = userStorage.findByUsername(username);
      if (existingUser) {
        throw new Error('Username already exists');
      }

      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      const newUser = createUser({
        username,
        password,
        role: 'staff',
      });

      userStorage.add(newUser);
      authStorage.setCurrentUser(newUser);
      setUser(newUser);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
