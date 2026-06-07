'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Payroll } from '@/types/payroll';
import { payrollStorage } from '@/lib/storage';
import { createPayroll } from '@/lib/generators';

interface PayrollContextType {
  payrolls: Payroll[];
  addPayroll: (data: Omit<Payroll, 'id' | 'createdAt' | 'grossSalary' | 'netSalary'>) => void;
  updatePayroll: (id: string, data: Partial<Payroll>) => void;
  deletePayroll: (id: string) => void;
  getPayroll: (id: string) => Payroll | undefined;
  getPayrollByEmployee: (employeeId: string) => Payroll[];
}

const PayrollContext = createContext<PayrollContextType | undefined>(undefined);

export function PayrollProvider({ children }: { children: ReactNode }) {
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);

  useEffect(() => {
    const loaded = payrollStorage.getAll();
    setPayrolls(loaded);
  }, []);

  const addPayroll = (data: Omit<Payroll, 'id' | 'createdAt' | 'grossSalary' | 'netSalary'>) => {
    const payroll = createPayroll(data);
    payrollStorage.add(payroll);
    setPayrolls([...payrolls, payroll]);
  };

  const updatePayroll = (id: string, data: Partial<Payroll>) => {
    payrollStorage.update(id, data);
    setPayrolls(payrolls.map(p => p.id === id ? { ...p, ...data } : p));
  };

  const deletePayroll = (id: string) => {
    payrollStorage.delete(id);
    setPayrolls(payrolls.filter(p => p.id !== id));
  };

  const getPayroll = (id: string) => {
    return payrolls.find(p => p.id === id);
  };

  const getPayrollByEmployee = (employeeId: string) => {
    return payrolls.filter(p => p.employeeId === employeeId);
  };

  return (
    <PayrollContext.Provider value={{ payrolls, addPayroll, updatePayroll, deletePayroll, getPayroll, getPayrollByEmployee }}>
      {children}
    </PayrollContext.Provider>
  );
}

export function usePayroll() {
  const context = useContext(PayrollContext);
  if (!context) {
    throw new Error('usePayroll must be used within PayrollProvider');
  }
  return context;
}
