export interface Employee {
  id: string;
  name: string;
  age: number;
  address: string;
  phoneNumber: string;
  joinDate: string; // YYYY-MM-DD
  department: string;
  createdAt: string;
}

export type Department = 
  | 'HRD' 
  | 'Finance' 
  | 'IT' 
  | 'Marketing' 
  | 'Sales' 
  | 'Production' 
  | 'Operational' 
  | 'Manager';

export const DEPARTMENTS: Department[] = [
  'HRD',
  'Finance',
  'IT',
  'Marketing',
  'Sales',
  'Production',
  'Operational',
  'Manager',
];
