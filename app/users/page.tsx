'use client';

import { useState, useMemo } from 'react';
import { useUsers } from '@/context/UserContext';
import { useAuth } from '@/context/AuthContext';
import { User } from '@/types/user';
import { UserForm } from '@/components/UserForm';
import { formatDateShort } from '@/lib/calculations';
import { Plus, Trash2, Edit, Search } from 'lucide-react';

const ITEMS_PER_PAGE = 10;

export default function UsersPage() {
  const { users, addUser, updateUser, deleteUser } = useUsers();
  const { user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Filter users based on search
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const query = searchQuery.toLowerCase();
      return (
        u.username.toLowerCase().includes(query) ||
        u.role.toLowerCase().includes(query) ||
        u.id.toLowerCase().includes(query)
      );
    });
  }, [users, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleFormSubmit = (data: Omit<User, 'id' | 'createdAt'>) => {
    if (editingUser) {
      // Only update password if provided
      const updateData = data.password ? data : { ...data, password: editingUser.password };
      updateUser(editingUser.id, updateData);
      setEditingUser(null);
    } else {
      addUser(data);
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id: string) => {
    // Prevent deleting current user
    if (currentUser?.id === id) {
      alert('Tidak dapat menghapus user yang sedang aktif');
      return;
    }
    deleteUser(id);
    setDeleteConfirm(null);
    if (paginatedUsers.length === 1 && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const openEditForm = (u: User) => {
    setEditingUser(u);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingUser(null);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Kelola User</h1>
        <p className="text-muted-foreground">Kelola pengguna sistem</p>
      </div>

      {/* Search and Add Button */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Cari username atau role..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <button
          onClick={() => {
            setEditingUser(null);
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium"
        >
          <Plus size={20} />
          Tambah
        </button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Username</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Role</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Dibuat</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    {searchQuery ? 'Tidak ada hasil pencarian' : 'Belum ada data user'}
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u) => {
                  const isCurrentUser = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-3 text-sm font-medium text-foreground">{u.id}</td>
                      <td className="px-6 py-3 text-sm text-foreground">
                        <div className="flex items-center gap-2">
                          {u.username}
                          {isCurrentUser && (
                            <span className="px-2 py-1 text-xs bg-primary/20 text-primary rounded-full">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            u.role === 'admin'
                              ? 'bg-primary/20 text-primary'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm text-muted-foreground">
                        {formatDateShort(u.createdAt)}
                      </td>
                      <td className="px-6 py-3 text-sm">
                        {isCurrentUser ? (
                          <span className="text-green-600 font-medium">Active</span>
                        ) : (
                          <span className="text-muted-foreground">Inactive</span>
                        )}
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditForm(u)}
                            className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(u.id)}
                            disabled={isCurrentUser}
                            className={`p-2 rounded-lg transition-colors ${
                              isCurrentUser
                                ? 'text-muted-foreground cursor-not-allowed'
                                : 'text-destructive hover:bg-destructive/10'
                            }`}
                            title={isCurrentUser ? 'Tidak dapat menghapus user aktif' : 'Hapus'}
                          >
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
              Menampilkan {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredUsers.length)} dari {filteredUsers.length}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-lg border border-input hover:bg-muted disabled:opacity-50 transition-colors text-sm font-medium"
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-input hover:bg-muted'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded-lg border border-input hover:bg-muted disabled:opacity-50 transition-colors text-sm font-medium"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Forms and Dialogs */}
      {isFormOpen && (
        <UserForm
          onSubmit={handleFormSubmit}
          onClose={closeForm}
          initialData={editingUser || undefined}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-lg border border-border p-6 max-w-sm shadow-lg">
            <h3 className="text-lg font-bold text-foreground mb-2">Hapus User?</h3>
            <p className="text-muted-foreground mb-6">
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 rounded-lg border border-input hover:bg-muted transition-colors text-foreground font-medium"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2 rounded-lg bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity font-medium"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
