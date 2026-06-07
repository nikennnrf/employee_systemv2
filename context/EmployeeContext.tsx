'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Employee } from '@/types/employee';
import { employeeStorage } from '@/lib/storage';
import { createEmployee } from '@/lib/generators';

interface EmployeeContextType {
  employees: Employee[];
  addEmployee: (data: Omit<Employee, 'id' | 'createdAt'>) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  getEmployee: (id: string) => Employee | undefined;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    const loaded = employeeStorage.getAll();
    setEmployees(loaded);
  }, []);

  const addEmployee = (data: Omit<Employee, 'id' | 'createdAt'>) => {
    const employee = createEmployee(data);
    employeeStorage.add(employee);
    setEmployees([...employees, employee]);
  };

  const updateEmployee = (id: string, data: Partial<Employee>) => {
    employeeStorage.update(id, data);
    setEmployees(employees.map(e => e.id === id ? { ...e, ...data } : e));
  };

  const deleteEmployee = (id: string) => {
    employeeStorage.delete(id);
    setEmployees(employees.filter(e => e.id !== id));
  };

  const getEmployee = (id: string) => {
    return employees.find(e => e.id === id);
  };

  return (
    <EmployeeContext.Provider value={{ employees, addEmployee, updateEmployee, deleteEmployee, getEmployee }}>
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees() {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployees must be used within EmployeeProvider');
  }
  return context;
}
