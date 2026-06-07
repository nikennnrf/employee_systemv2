'use client';

import { useState } from 'react';
import { User } from '@/types/user';
import { X } from 'lucide-react';

interface UserFormProps {
  onSubmit: (data: Omit<User, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  initialData?: User;
  isLoading?: boolean;
}

export function UserForm({ onSubmit, onClose, initialData, isLoading }: UserFormProps) {
  const [formData, setFormData] = useState({
    username: initialData?.username || '',
    password: initialData?.password || '',
    role: initialData?.role || 'staff',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username harus diisi';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username minimal 3 karakter';
    }

    if (!initialData && (!formData.password || formData.password.length < 6)) {
      newErrors.password = 'Password minimal 6 karakter';
    } else if (initialData && formData.password && formData.password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    onSubmit({
      username: formData.username,
      password: formData.password,
      role: formData.role as 'admin' | 'staff',
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-lg border border-border w-full max-w-md shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-bold text-foreground">
            {initialData ? 'Edit User' : 'Tambah User'}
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
              Username
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className={`w-full px-3 py-2 rounded-lg border ${
                errors.username ? 'border-destructive' : 'border-input'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              placeholder="Username"
            />
            {errors.username && <p className="text-xs text-destructive mt-1">{errors.username}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className={`w-full px-3 py-2 rounded-lg border ${
                errors.password ? 'border-destructive' : 'border-input'
              } bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary`}
              placeholder={initialData ? 'Kosongkan jika tidak ingin mengubah' : 'Password'}
            />
            {errors.password && <p className="text-xs text-destructive mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Role
            </label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>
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
