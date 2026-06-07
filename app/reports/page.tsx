'use client';

import { useMemo, useState } from 'react';
import { usePayroll } from '@/context/PayrollContext';
import { useEmployees } from '@/context/EmployeeContext';
import { formatCurrency } from '@/lib/calculations';
import { DEPARTMENTS } from '@/types/employee';
import { BarChart2, TrendingUp, Users, DollarSign } from 'lucide-react';

function formatMonthLabel(ym: string) {
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
}

export default function ReportsPage() {
  const { payrolls } = usePayroll();
  const { employees } = useEmployees();
  const [activeTab, setActiveTab] = useState<'monthly' | 'department'>('monthly');

  // ── Monthly trend (last 6 months) ──────────────────────────────────────
  const monthlyData = useMemo(() => {
    const map: Record<string, { gross: number; net: number; count: number }> = {};
    payrolls.forEach((p) => {
      const ym = p.date.substring(0, 7);
      if (!map[ym]) map[ym] = { gross: 0, net: 0, count: 0 };
      map[ym].gross += p.grossSalary;
      map[ym].net += p.netSalary;
      map[ym].count += 1;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6);
  }, [payrolls]);

  // ── By Department ───────────────────────────────────────────────────────
  const deptData = useMemo(() => {
    const map: Record<string, { net: number; count: number; empCount: number }> = {};
    DEPARTMENTS.forEach((d) => { map[d] = { net: 0, count: 0, empCount: 0 }; });
    payrolls.forEach((p) => {
      const emp = employees.find((e) => e.id === p.employeeId);
      const dept = emp?.department || 'Unknown';
      if (!map[dept]) map[dept] = { net: 0, count: 0, empCount: 0 };
      map[dept].net += p.netSalary;
      map[dept].count += 1;
    });
    employees.forEach((e) => {
      if (map[e.department]) map[e.department].empCount += 1;
    });
    return Object.entries(map)
      .filter(([, v]) => v.count > 0)
      .sort(([, a], [, b]) => b.net - a.net);
  }, [payrolls, employees]);

  // ── Summary Stats ───────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const totalNet = payrolls.reduce((s, p) => s + p.netSalary, 0);
    const totalGross = payrolls.reduce((s, p) => s + p.grossSalary, 0);
    const avgNet = payrolls.length ? totalNet / payrolls.length : 0;
    const now = new Date().toISOString().substring(0, 7);
    const thisMonth = payrolls.filter((p) => p.date.startsWith(now));
    return { totalNet, totalGross, avgNet, thisMonthCount: thisMonth.length, thisMonthNet: thisMonth.reduce((s, p) => s + p.netSalary, 0) };
  }, [payrolls]);

  // ── Chart helpers ───────────────────────────────────────────────────────
  const monthlyMax = Math.max(...monthlyData.map(([, v]) => v.net), 1);
  const deptMax = Math.max(...deptData.map(([, v]) => v.net), 1);

  const BAR_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

  if (payrolls.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-80 text-center">
        <BarChart2 size={48} className="text-muted-foreground mb-4 opacity-40" />
        <h2 className="text-xl font-bold text-foreground mb-2">Belum Ada Data</h2>
        <p className="text-muted-foreground">Tambahkan data penggajian untuk melihat laporan.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Laporan & Grafik</h1>
        <p className="text-muted-foreground">Ringkasan dan analisis data penggajian</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Pengeluaran', value: formatCurrency(stats.totalNet), icon: DollarSign, sub: 'Semua periode' },
          { label: 'Bulan Ini', value: formatCurrency(stats.thisMonthNet), icon: TrendingUp, sub: `${stats.thisMonthCount} transaksi` },
          { label: 'Rata-rata Gaji', value: formatCurrency(stats.avgNet), icon: BarChart2, sub: 'Per slip gaji' },
          { label: 'Total Karyawan', value: employees.length, icon: Users, sub: 'Terdaftar' },
        ].map(({ label, value, icon: Icon, sub }) => (
          <div key={label} className="bg-card border border-border rounded-lg p-5 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Icon size={18} />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-border">
        {(['monthly', 'department'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab === 'monthly' ? 'Tren Bulanan' : 'Per Departemen'}
          </button>
        ))}
      </div>

      {/* Monthly Chart */}
      {activeTab === 'monthly' && (
        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-bold text-foreground mb-1">Tren Gaji Bersih</h2>
          <p className="text-sm text-muted-foreground mb-6">6 bulan terakhir</p>

          {monthlyData.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">Belum ada data bulanan</p>
          ) : (
            <>
              {/* Bar Chart */}
              <div className="flex items-end gap-3 h-52 mb-3">
                {monthlyData.map(([ym, v], i) => {
                  const pct = (v.net / monthlyMax) * 100;
                  return (
                    <div key={ym} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                      <span className="text-xs text-muted-foreground font-medium">{formatCurrency(v.net).replace('Rp\u00A0', 'Rp').replace(/,00$/, '')}</span>
                      <div
                        className="w-full rounded-t-md transition-all duration-500"
                        style={{ height: `${Math.max(pct, 4)}%`, backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                        title={`${formatMonthLabel(ym)}: ${formatCurrency(v.net)}`}
                      />
                    </div>
                  );
                })}
              </div>
              {/* X labels */}
              <div className="flex gap-3">
                {monthlyData.map(([ym]) => (
                  <div key={ym} className="flex-1 text-center text-xs text-muted-foreground font-medium">
                    {formatMonthLabel(ym)}
                  </div>
                ))}
              </div>

              {/* Monthly detail table */}
              <div className="mt-6 border-t border-border pt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left">
                      <th className="pb-2 font-semibold text-muted-foreground">Bulan</th>
                      <th className="pb-2 font-semibold text-muted-foreground text-right">Transaksi</th>
                      <th className="pb-2 font-semibold text-muted-foreground text-right">Gaji Kotor</th>
                      <th className="pb-2 font-semibold text-muted-foreground text-right">Gaji Bersih</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyData.slice().reverse().map(([ym, v]) => (
                      <tr key={ym} className="border-t border-border">
                        <td className="py-2 text-foreground font-medium">{formatMonthLabel(ym)}</td>
                        <td className="py-2 text-right text-muted-foreground">{v.count}</td>
                        <td className="py-2 text-right text-foreground">{formatCurrency(v.gross)}</td>
                        <td className="py-2 text-right font-semibold text-primary">{formatCurrency(v.net)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Department Chart */}
      {activeTab === 'department' && (
        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-bold text-foreground mb-1">Pengeluaran per Departemen</h2>
          <p className="text-sm text-muted-foreground mb-6">Total gaji bersih seluruh periode</p>

          {deptData.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">Belum ada data departemen</p>
          ) : (
            <div className="space-y-4">
              {deptData.map(([dept, v], i) => {
                const pct = (v.net / deptMax) * 100;
                return (
                  <div key={dept}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-sm flex-shrink-0"
                          style={{ backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                        />
                        <span className="text-sm font-medium text-foreground">{dept}</span>
                        <span className="text-xs text-muted-foreground">({v.empCount} karyawan, {v.count} slip)</span>
                      </div>
                      <span className="text-sm font-semibold text-foreground">{formatCurrency(v.net)}</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
