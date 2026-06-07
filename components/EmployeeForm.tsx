'use client';

import { useState, useEffect } from 'react';
import { Employee, DEPARTMENTS } from '@/types/employee';
import { X } from 'lucide-react';

interface EmployeeFormProps {
  onSubmit: (data: Omit<Employee, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  initialData?: Employee;
  isLoading?: boolean;
}

export function EmployeeForm({ onSubmit, onClose, initialData, isLoading }: EmployeeFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    age: initialData?.age || '',
    address: initialData?.address || '',
    phoneNumber: initialData?.phoneNumber || '',
    joinDate: initialData?.joinDate || '',
    department: initialData?.department || 'HRD',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nama harus diisi';
    }
    if (!formData.age || parseInt(formData.age) < 18) {
      newErrors.age = 'Umur harus minimal 18 tahun';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Alamat harus diisi';
    }
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Nomor telepon harus diisi';
    }
    if (!formData.joinDate) {
      newErrors.joinDate = 'Tanggal masuk harus diisi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    onSubmit({
      name: formData.name,
      age: parseInt(formData.age),
      address: formData.address,
      phoneNumber: formData.phoneNumber,
      joinDate: formData.joinDate,
      department: formData.department,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-lg border border-border w-full max-w-md max-h-96 overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border flex items-center justify-between p-6">
          <h2 className="text-lg font-bold text-foreground">
            {initialData ? 'Edit Karyawan' : 'Tambah Karyawan'}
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
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Nama
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-3 py-2 rounded-lg border ${
                errors.name ? 'border-destructive' : 'border-input'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              placeholder="Nama lengkap"
            />
            {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Umur
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border ${
                  errors.age ? 'border-destructive' : 'border-input'
                } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
                placeholder="Umur"
              />
              {errors.age && <p className="text-xs text-destructive mt-1">{errors.age}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Departemen
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Alamat
            </label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className={`w-full px-3 py-2 rounded-lg border ${
                errors.address ? 'border-destructive' : 'border-input'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none`}
              placeholder="Alamat lengkap"
              rows={2}
            />
            {errors.address && <p className="text-xs text-destructive mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Nomor Telepon
            </label>
            <input
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className={`w-full px-3 py-2 rounded-lg border ${
                errors.phoneNumber ? 'border-destructive' : 'border-input'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              placeholder="+62 812 3456 7890"
            />
            {errors.phoneNumber && <p className="text-xs text-destructive mt-1">{errors.phoneNumber}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Tanggal Masuk
            </label>
            <input
              type="date"
              value={formData.joinDate}
              onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
              className={`w-full px-3 py-2 rounded-lg border ${
                errors.joinDate ? 'border-destructive' : 'border-input'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
            />
            {errors.joinDate && <p className="text-xs text-destructive mt-1">{errors.joinDate}</p>}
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
