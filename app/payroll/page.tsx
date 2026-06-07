'use client';

import { useState, useMemo } from 'react';
import { usePayroll } from '@/context/PayrollContext';
import { useEmployees } from '@/context/EmployeeContext';
import { Payroll } from '@/types/payroll';
import { DEPARTMENTS } from '@/types/employee';
import { PayrollForm } from '@/components/PayrollForm';
import { formatDateShort, formatCurrency } from '@/lib/calculations';
import { Plus, Trash2, Edit, Search, Filter, X } from 'lucide-react';

const ITEMS_PER_PAGE = 10;

function getMonthOptions(payrolls: Payroll[]) {
  const months = new Set(payrolls.map((p) => p.date.substring(0, 7)));
  return Array.from(months).sort((a, b) => b.localeCompare(a));
}

function formatMonthLabel(ym: string) {
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long' });
}

export default function PayrollPage() {
  const { payrolls, addPayroll, updatePayroll, deletePayroll } = usePayroll();
  const { employees } = useEmployees();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPayroll, setEditingPayroll] = useState<Payroll | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const monthOptions = useMemo(() => getMonthOptions(payrolls), [payrolls]);

  const activeFilterCount = [filterMonth, filterDepartment].filter(Boolean).length;

  const filteredPayrolls = useMemo(() => {
    return payrolls.filter((payroll) => {
      const employee = employees.find((e) => e.id === payroll.employeeId);
      const query = searchQuery.toLowerCase();

      const matchSearch =
        !query ||
        payroll.id.toLowerCase().includes(query) ||
        payroll.date.includes(searchQuery) ||
        employee?.name.toLowerCase().includes(query);

      const matchMonth = !filterMonth || payroll.date.startsWith(filterMonth);

      const matchDept =
        !filterDepartment || employee?.department === filterDepartment;

      return matchSearch && matchMonth && matchDept;
    });
  }, [payrolls, employees, searchQuery, filterMonth, filterDepartment]);

  // Summary for filtered results
  const filteredSummary = useMemo(() => ({
    totalNetSalary: filteredPayrolls.reduce((s, p) => s + p.netSalary, 0),
    totalGrossSalary: filteredPayrolls.reduce((s, p) => s + p.grossSalary, 0),
    count: filteredPayrolls.length,
  }), [filteredPayrolls]);

  const totalPages = Math.ceil(filteredPayrolls.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedPayrolls = filteredPayrolls.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const resetFilters = () => {
    setFilterMonth('');
    setFilterDepartment('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleFormSubmit = (data: Omit<Payroll, 'id' | 'createdAt' | 'grossSalary' | 'netSalary'>) => {
    if (editingPayroll) {
      const grossSalary = data.baseSalary + data.allowance + data.incentive;
      const netSalary = grossSalary - data.deduction;
      updatePayroll(editingPayroll.id, { ...data, grossSalary, netSalary });
      setEditingPayroll(null);
    } else {
      addPayroll(data);
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id: string) => {
    deletePayroll(id);
    setDeleteConfirm(null);
    if (paginatedPayrolls.length === 1 && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const openEditForm = (payroll: Payroll) => {
    setEditingPayroll(payroll);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingPayroll(null);
  };

  const getEmployeeName = (employeeId: string) =>
    employees.find((e) => e.id === employeeId)?.name || employeeId;

  const hasAnyFilter = searchQuery || filterMonth || filterDepartment;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Penggajian</h1>
        <p className="text-muted-foreground">Kelola data penggajian karyawan</p>
      </div>

      {/* Search, Filter, Add */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="flex-1 min-w-48 relative">
          <Search className="absolute left-3 top-3 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Cari nama karyawan, ID, atau tanggal..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border font-medium transition-colors relative ${
            showFilters || activeFilterCount > 0
              ? 'bg-primary text-primary-foreground border-primary'
              : 'border-input hover:bg-muted text-foreground'
          }`}
        >
          <Filter size={18} />
          Filter
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 text-xs rounded-full bg-destructive text-destructive-foreground flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>

        <button
          onClick={() => { setEditingPayroll(null); setIsFormOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium"
        >
          <Plus size={20} />
          Tambah
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-card border border-border rounded-lg p-4 mb-4 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-40">
            <label className="block text-sm font-medium text-foreground mb-1">Bulan</label>
            <select
              value={filterMonth}
              onChange={(e) => { setFilterMonth(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            >
              <option value="">Semua Bulan</option>
              {monthOptions.map((m) => (
                <option key={m} value={m}>{formatMonthLabel(m)}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-40">
            <label className="block text-sm font-medium text-foreground mb-1">Departemen</label>
            <select
              value={filterDepartment}
              onChange={(e) => { setFilterDepartment(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            >
              <option value="">Semua Departemen</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {hasAnyFilter && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-colors border border-destructive/30 font-medium"
            >
              <X size={16} />
              Reset Filter
            </button>
          )}
        </div>
      )}

      {/* Active filter chips */}
      {(filterMonth || filterDepartment) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {filterMonth && (
            <span className="flex items-center gap-1.5 text-xs px-3 py-1 bg-primary/10 text-primary rounded-full font-medium">
              {formatMonthLabel(filterMonth)}
              <button onClick={() => { setFilterMonth(''); setCurrentPage(1); }}><X size={12} /></button>
            </span>
          )}
          {filterDepartment && (
            <span className="flex items-center gap-1.5 text-xs px-3 py-1 bg-primary/10 text-primary rounded-full font-medium">
              {filterDepartment}
              <button onClick={() => { setFilterDepartment(''); setCurrentPage(1); }}><X size={12} /></button>
            </span>
          )}
        </div>
      )}

      {/* Summary bar — shown when filter active */}
      {hasAnyFilter && filteredPayrolls.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground font-medium mb-1">Jumlah Record</p>
            <p className="text-xl font-bold text-foreground">{filteredSummary.count}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground font-medium mb-1">Total Gaji Kotor</p>
            <p className="text-xl font-bold text-foreground">{formatCurrency(filteredSummary.totalGrossSalary)}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground font-medium mb-1">Total Gaji Bersih</p>
            <p className="text-xl font-bold text-primary">{formatCurrency(filteredSummary.totalNetSalary)}</p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Tanggal</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Karyawan</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Departemen</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Gaji Pokok</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Gaji Kotor</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Gaji Bersih</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPayrolls.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Search size={32} className="opacity-30" />
                      <p>{hasAnyFilter ? 'Tidak ada hasil untuk filter yang dipilih' : 'Belum ada data penggajian'}</p>
                      {hasAnyFilter && (
                        <button onClick={resetFilters} className="text-primary text-sm hover:underline">
                          Reset filter
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedPayrolls.map((payroll) => {
                  const emp = employees.find((e) => e.id === payroll.employeeId);
                  return (
                    <tr key={payroll.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-3 text-sm font-medium text-foreground">{payroll.id}</td>
                      <td className="px-6 py-3 text-sm text-foreground">{formatDateShort(payroll.date)}</td>
                      <td className="px-6 py-3 text-sm text-foreground">{getEmployeeName(payroll.employeeId)}</td>
                      <td className="px-6 py-3 text-sm">
                        <span className="px-2 py-1 bg-muted rounded-md text-xs font-medium text-muted-foreground">
                          {emp?.department || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm text-right text-foreground">{formatCurrency(payroll.baseSalary)}</td>
                      <td className="px-6 py-3 text-sm text-right text-foreground">{formatCurrency(payroll.grossSalary)}</td>
                      <td className="px-6 py-3 text-sm text-right font-semibold text-primary">{formatCurrency(payroll.netSalary)}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEditForm(payroll)} className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors" title="Edit">
                            <Edit size={18} />
                          </button>
                          <button onClick={() => setDeleteConfirm(payroll.id)} className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors" title="Hapus">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/50">
            <p className="text-sm text-muted-foreground">
              Menampilkan {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, filteredPayrolls.length)} dari {filteredPayrolls.length}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="px-3 py-1 rounded-lg border border-input hover:bg-muted disabled:opacity-50 transition-colors text-sm font-medium">
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button key={page} onClick={() => setCurrentPage(page)} className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${currentPage === page ? 'bg-primary text-primary-foreground' : 'border border-input hover:bg-muted'}`}>
                  {page}
                </button>
              ))}
              <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="px-3 py-1 rounded-lg border border-input hover:bg-muted disabled:opacity-50 transition-colors text-sm font-medium">
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {isFormOpen && (
        <PayrollForm onSubmit={handleFormSubmit} onClose={closeForm} initialData={editingPayroll || undefined} />
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-lg border border-border p-6 max-w-sm shadow-lg">
            <h3 className="text-lg font-bold text-foreground mb-2">Hapus Penggajian?</h3>
            <p className="text-muted-foreground mb-6">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 rounded-lg border border-input hover:bg-muted transition-colors text-foreground font-medium">Batal</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 px-4 py-2 rounded-lg bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
