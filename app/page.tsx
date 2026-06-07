'use client';

import { useEmployees } from '@/context/EmployeeContext';
import { usePayroll } from '@/context/PayrollContext';
import { useAuth } from '@/context/AuthContext';
import { StatsCard } from '@/components/StatsCard';
import { formatCurrency, formatNumber } from '@/lib/calculations';
import { Users, DollarSign, TrendingUp, User } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { employees } = useEmployees();
  const { payrolls } = usePayroll();
  const { user } = useAuth();

  // Calculate statistics
  const totalEmployees = employees.length;
  const totalPayrolls = payrolls.length;
  const totalSalaryExpense = payrolls.reduce((sum, p) => sum + p.netSalary, 0);
  
  // Get current month payrolls
  const now = new Date();
  const currentMonth = now.toISOString().substring(0, 7); // YYYY-MM
  const monthlyPayrolls = payrolls.filter(p => p.date.startsWith(currentMonth));
  const monthlyExpense = monthlyPayrolls.reduce((sum, p) => sum + p.netSalary, 0);

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Selamat datang, {user?.username}!</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Karyawan"
          value={totalEmployees}
          icon={<Users size={24} />}
          description={`${totalEmployees} karyawan terdaftar`}
        />
        <StatsCard
          title="Penggajian Bulan Ini"
          value={monthlyPayrolls.length}
          icon={<TrendingUp size={24} />}
          description={`${monthlyPayrolls.length} catatan penggajian`}
        />
        <StatsCard
          title="Total Gaji Bulan Ini"
          value={formatCurrency(monthlyExpense)}
          icon={<DollarSign size={24} />}
          description="Pengeluaran gaji bulan ini"
        />
        <StatsCard
          title="Total Pengeluaran"
          value={formatCurrency(totalSalaryExpense)}
          icon={<User size={24} />}
          description={`${totalPayrolls} catatan penggajian`}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
        <h2 className="text-lg font-bold text-foreground mb-4">Menu Utama</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/employees"
            className="p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-primary group-hover:scale-110 transition-transform" size={24} />
              <h3 className="font-semibold text-foreground">Kelola Karyawan</h3>
            </div>
            <p className="text-sm text-muted-foreground">Tambah, edit, atau hapus data karyawan</p>
          </Link>

          <Link
            href="/payroll"
            className="p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="text-primary group-hover:scale-110 transition-transform" size={24} />
              <h3 className="font-semibold text-foreground">Penggajian</h3>
            </div>
            <p className="text-sm text-muted-foreground">Kelola data penggajian karyawan</p>
          </Link>

          <Link
            href="/users"
            className="p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <div className="flex items-center gap-3 mb-2">
              <User className="text-primary group-hover:scale-110 transition-transform" size={24} />
              <h3 className="font-semibold text-foreground">Kelola User</h3>
            </div>
            <p className="text-sm text-muted-foreground">Kelola pengguna sistem</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
