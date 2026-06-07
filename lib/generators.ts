import { Employee } from '@/types/employee';
import { Payroll } from '@/types/payroll';
import { User } from '@/types/user';
import { employeeStorage, payrollStorage, userStorage } from './storage';

export const generateEmployeeId = (): string => {
  const employees = employeeStorage.getAll();
  const nextNumber = employees.length + 1;
  return `EMP${String(nextNumber).padStart(3, '0')}`;
};

export const generatePayrollId = (): string => {
  const payrolls = payrollStorage.getAll();
  const nextNumber = payrolls.length + 1;
  return `PAY${String(nextNumber).padStart(3, '0')}`;
};

export const generateUserId = (): string => {
  const users = userStorage.getAll();
  const nextNumber = users.length + 1;
  return `USER${String(nextNumber).padStart(3, '0')}`;
};

export const createEmployee = (data: Omit<Employee, 'id' | 'createdAt'>): Employee => {
  return {
    ...data,
    id: generateEmployeeId(),
    createdAt: new Date().toISOString(),
  };
};

export const createPayroll = (data: Omit<Payroll, 'id' | 'createdAt' | 'grossSalary' | 'netSalary'>): Payroll => {
  const grossSalary = data.baseSalary + data.allowance + data.incentive;
  const netSalary = grossSalary - data.deduction;
  
  return {
    ...data,
    id: generatePayrollId(),
    grossSalary,
    netSalary,
    createdAt: new Date().toISOString(),
  };
};

export const createUser = (data: Omit<User, 'id' | 'createdAt'>): User => {
  return {
    ...data,
    id: generateUserId(),
    createdAt: new Date().toISOString(),
  };
};
