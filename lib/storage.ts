import { Employee } from '@/types/employee';
import { Payroll } from '@/types/payroll';
import { User } from '@/types/user';

const STORAGE_KEYS = {
  EMPLOYEES: 'payroll_employees',
  PAYROLLS: 'payroll_records',
  USERS: 'payroll_users',
  AUTH_USER: 'payroll_auth_user',
};

// Employee Storage
export const employeeStorage = {
  getAll: (): Employee[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    return data ? JSON.parse(data) : [];
  },
  
  save: (employees: Employee[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  },
  
  add: (employee: Employee) => {
    const employees = employeeStorage.getAll();
    employees.push(employee);
    employeeStorage.save(employees);
  },
  
  update: (id: string, employee: Partial<Employee>) => {
    const employees = employeeStorage.getAll();
    const index = employees.findIndex(e => e.id === id);
    if (index !== -1) {
      employees[index] = { ...employees[index], ...employee };
      employeeStorage.save(employees);
    }
  },
  
  delete: (id: string) => {
    const employees = employeeStorage.getAll();
    const filtered = employees.filter(e => e.id !== id);
    employeeStorage.save(filtered);
  },
};

// Payroll Storage
export const payrollStorage = {
  getAll: (): Payroll[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.PAYROLLS);
    return data ? JSON.parse(data) : [];
  },
  
  save: (payrolls: Payroll[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.PAYROLLS, JSON.stringify(payrolls));
  },
  
  add: (payroll: Payroll) => {
    const payrolls = payrollStorage.getAll();
    payrolls.push(payroll);
    payrollStorage.save(payrolls);
  },
  
  update: (id: string, payroll: Partial<Payroll>) => {
    const payrolls = payrollStorage.getAll();
    const index = payrolls.findIndex(p => p.id === id);
    if (index !== -1) {
      payrolls[index] = { ...payrolls[index], ...payroll };
      payrollStorage.save(payrolls);
    }
  },
  
  delete: (id: string) => {
    const payrolls = payrollStorage.getAll();
    const filtered = payrolls.filter(p => p.id !== id);
    payrollStorage.save(filtered);
  },
};

// User Storage
export const userStorage = {
  getAll: (): User[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },
  
  save: (users: User[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },
  
  add: (user: User) => {
    const users = userStorage.getAll();
    users.push(user);
    userStorage.save(users);
  },
  
  update: (id: string, user: Partial<User>) => {
    const users = userStorage.getAll();
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...user };
      userStorage.save(users);
    }
  },
  
  delete: (id: string) => {
    const users = userStorage.getAll();
    const filtered = users.filter(u => u.id !== id);
    userStorage.save(filtered);
  },
  
  findByUsername: (username: string): User | null => {
    const users = userStorage.getAll();
    return users.find(u => u.username === username) || null;
  },
};

// Auth Storage
export const authStorage = {
  setCurrentUser: (user: User | null) => {
    if (typeof window === 'undefined') return;
    if (user) {
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    }
  },
  
  getCurrentUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
    return data ? JSON.parse(data) : null;
  },
};

// Initialize default admin if needed
export const initializeDefaultAdmin = () => {
  const users = userStorage.getAll();
  if (users.length === 0) {
    const adminUser: User = {
      id: 'USER001',
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      createdAt: new Date().toISOString(),
    };
    userStorage.add(adminUser);
  }
};
