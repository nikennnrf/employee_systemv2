export interface Payroll {
  id: string;
  date: string; // YYYY-MM-DD
  employeeId: string;
  baseSalary: number;
  allowance: number;
  incentive: number;
  grossSalary: number; // calculated
  deduction: number;
  netSalary: number; // calculated
  notes: string;
  createdAt: string;
}

export interface PayrollInput {
  date: string;
  employeeId: string;
  baseSalary: number;
  allowance: number;
  incentive: number;
  deduction: number;
  notes: string;
}
