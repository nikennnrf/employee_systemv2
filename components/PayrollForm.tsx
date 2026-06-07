'use client';

import { useState, useEffect } from 'react';
import { Payroll } from '@/types/payroll';
import { useEmployees } from '@/context/EmployeeContext';
import { calculateGrossSalary, calculateNetSalary, formatCurrency } from '@/lib/calculations';
import { X } from 'lucide-react';

interface PayrollFormProps {
  onSubmit: (data: Omit<Payroll, 'id' | 'createdAt' | 'grossSalary' | 'netSalary'>) => void;
  onClose: () => void;
  initialData?: Payroll;
  isLoading?: boolean;
}

export function PayrollForm({ onSubmit, onClose, initialData, isLoading }: PayrollFormProps) {
  const { employees } = useEmployees();
  
  const [formData, setFormData] = useState({
    date: initialData?.date || new Date().toISOString().split('T')[0],
    employeeId: initialData?.employeeId || '',
    baseSalary: initialData?.baseSalary || '',
    allowance: initialData?.allowance || '',
    incentive: initialData?.incentive || '',
    deduction: initialData?.deduction || '',
    notes: initialData?.notes || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const baseSalary = parseFloat(formData.baseSalary) || 0;
  const allowance = parseFloat(formData.allowance) || 0;
  const incentive = parseFloat(formData.incentive) || 0;
  const deduction = parseFloat(formData.deduction) || 0;
  const grossSalary = calculateGrossSalary(baseSalary, allowance, incentive);
  const netSalary = calculateNetSalary(grossSalary, deduction);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.date) {
      newErrors.date = 'Tanggal harus diisi';
    }
    if (!formData.employeeId) {
      newErrors.employeeId = 'Karyawan harus dipilih';
    }
    if (!formData.baseSalary || parseFloat(formData.baseSalary) <= 0) {
      newErrors.baseSalary = 'Gaji pokok harus lebih dari 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    onSubmit({
      date: formData.date,
      employeeId: formData.employeeId,
      baseSalary: parseFloat(formData.baseSalary),
      allowance: parseFloat(formData.allowance) || 0,
      incentive: parseFloat(formData.incentive) || 0,
      deduction: parseFloat(formData.deduction) || 0,
      notes: formData.notes,
    });
  };

  const selectedEmployee = employees.find(e => e.id === formData.employeeId);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-lg border border-border w-full max-w-2xl max-h-96 overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border flex items-center justify-between p-6">
          <h2 className="text-lg font-bold text-foreground">
            {initialData ? 'Edit Penggajian' : 'Tambah Penggajian'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Tanggal
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border ${
                  errors.date ? 'border-destructive' : 'border-input'
                } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              />
              {errors.date && <p className="text-xs text-destructive mt-1">{errors.date}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Karyawan
              </label>
              <select
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border ${
                  errors.employeeId ? 'border-destructive' : 'border-input'
                } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              >
                <option value="">Pilih Karyawan</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.id})
                  </option>
                ))}
              </select>
              {errors.employeeId && <p className="text-xs text-destructive mt-1">{errors.employeeId}</p>}
            </div>
          </div>

          {selectedEmployee && (
            <div className="p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
              <p><strong>Karyawan:</strong> {selectedEmployee.name}</p>
              <p><strong>Departemen:</strong> {selectedEmployee.department}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Gaji Pokok
              </label>
              <input
                type="number"
                value={formData.baseSalary}
                onChange={(e) => setFormData({ ...formData, baseSalary: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border ${
                  errors.baseSalary ? 'border-destructive' : 'border-input'
                } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
                placeholder="0"
              />
              {errors.baseSalary && <p className="text-xs text-destructive mt-1">{errors.baseSalary}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Tunjangan
              </label>
              <input
                type="number"
                value={formData.allowance}
                onChange={(e) => setFormData({ ...formData, allowance: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Insentif
              </label>
              <input
                type="number"
                value={formData.incentive}
                onChange={(e) => setFormData({ ...formData, incentive: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Potongan
              </label>
              <input
                type="number"
                value={formData.deduction}
                onChange={(e) => setFormData({ ...formData, deduction: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="0"
              />
            </div>
          </div>

          {/* Calculations Display */}
          <div className="p-4 bg-muted/50 rounded-lg space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gaji Kotor:</span>
              <span className="font-semibold text-foreground">{formatCurrency(grossSalary)}</span>
            </div>
            <div className="flex justify-between text-destructive">
              <span className="text-muted-foreground">Potongan:</span>
              <span className="font-semibold">- {formatCurrency(deduction)}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between">
              <span className="text-muted-foreground font-medium">Gaji Bersih:</span>
              <span className="font-bold text-lg text-primary">{formatCurrency(netSalary)}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Catatan
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="Catatan tambahan (opsional)"
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg border border-input hover:bg-muted transition-colors text-foreground font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity font-medium"
            >
              {isLoading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
