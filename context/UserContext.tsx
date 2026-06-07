'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types/user';
import { userStorage } from '@/lib/storage';
import { createUser } from '@/lib/generators';

interface UserContextType {
  users: User[];
  addUser: (data: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  deleteUser: (id: string) => void;
  getUser: (id: string) => User | undefined;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const loaded = userStorage.getAll();
    setUsers(loaded);
  }, []);

  const addUser = (data: Omit<User, 'id' | 'createdAt'>) => {
    const user = createUser(data);
    userStorage.add(user);
    setUsers([...users, user]);
  };

  const updateUser = (id: string, data: Partial<User>) => {
    userStorage.update(id, data);
    setUsers(users.map(u => u.id === id ? { ...u, ...data } : u));
  };

  const deleteUser = (id: string) => {
    userStorage.delete(id);
    setUsers(users.filter(u => u.id !== id));
  };

  const getUser = (id: string) => {
    return users.find(u => u.id === id);
  };

  return (
    <UserContext.Provider value={{ users, addUser, updateUser, deleteUser, getUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUsers() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers must be used within UserProvider');
  }
  return context;
}
