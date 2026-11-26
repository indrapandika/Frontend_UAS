'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Users, Trash2, Shield } from 'lucide-react';

export default function ManageUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get('/users');
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setUsers(data);
    } catch (error) {
      showToast('Gagal memuat daftar pengguna dari server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId, newRoleId) => {
    setUpdatingId(userId);
    try {
      await api.patch(`/users/${userId}`, { role_id: Number(newRoleId) });
      showToast('Role pengguna berhasil diperbarui.', 'success');
      fetchUsers();
    } catch (error) {
      showToast(error.response?.data?.message || 'Gagal mengubah role pengguna.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Yakin ingin menghapus akun "${name}" secara permanen?`)) return;

    try {
      await api.delete(`/users/${userId}`);
      showToast(`Akun ${name} berhasil dihapus.`, 'success');
      fetchUsers();
    } catch (error) {
      showToast(error.response?.data?.message || 'Gagal menghapus pengguna.', 'error');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Kelola Pengguna</h1>
            <p className="text-slate-400 text-sm">
              Atur hak akses (role) untuk Administrator, Organizer, dan Participant.
            </p>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-10 text-center text-slate-400 animate-pulse">
              Memuat daftar pengguna...
            </div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center text-slate-400">Tidak ada data pengguna.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Nama Lengkap</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map((u) => {
                    const isSelf = Number(currentUser?.user_id) === Number(u.user_id);
                    const currentRoleId = Number(u.role_id) || 3;

                    return (
                      <tr key={u.user_id} className="hover:bg-slate-800/40">
                        <td className="px-6 py-4 text-slate-400">#{u.user_id}</td>
                        <td className="px-6 py-4 font-medium text-white">
                          <div className="flex items-center gap-2">
                            <span>{u.name}</span>
                            {isSelf && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
                                <Shield className="w-3 h-3" />
                                Anda
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-300">{u.email}</td>
                        <td className="px-6 py-4">
                          { currentRoleId == 1 ? "Administrator" : currentRoleId == 2 ? "Organizer" : "Participant" }
                          {/* <select
                            disabled={isSelf || updatingId === u.user_id}
                            value={currentRoleId}
                            onChange={(e) => handleRoleChange(u.user_id, e.target.value)}
                            className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <option value={1}>Administrator</option>
                            <option value={2}>Organizer</option>
                            <option value={3}>Participant</option>
                          </select> */}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            // disabled={isSelf}
                            disabled
                            // onClick={() => handleDelete(u.user_id, u.name)}
                            onClick={() => {}}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 disabled:opacity-40 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Nonaktifkan</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}