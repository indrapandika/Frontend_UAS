'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Users, Trash2 } from 'lucide-react';

const DUMMY_USERS = [
  { id: 1, name: 'Admin Utama', email: 'admin@ems.ac.id', role_id: 1, role: { name: 'Admin' } },
  { id: 2, name: 'Made Arya', email: 'arya@undiksha.ac.id', role_id: 2, role: { name: 'Organizer' } },
  { id: 3, name: 'I Gede Indra', email: 'indra@student.undiksha.ac.id', role_id: 3, role: { name: 'Participant' } },
];

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUsingDummy, setIsUsingDummy] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      const data = res.data.data || res.data;
      setUsers(Array.isArray(data) ? data : DUMMY_USERS);
    } catch (error) {
      setUsers(DUMMY_USERS);
      setIsUsingDummy(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRoleId) => {
    const roleMap = { 1: 'Admin', 2: 'Organizer', 3: 'Participant' };
    try {
      await api.patch(`/users/${userId}`, { role_id: Number(newRoleId) });
      fetchUsers();
    } catch (error) {
      if (isUsingDummy) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId
              ? { ...u, role_id: Number(newRoleId), role: { name: roleMap[newRoleId] } }
              : u
          )
        );
      } else {
        alert(error.response?.data?.message || 'Gagal mengubah role pengguna.');
      }
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Yakin ingin menghapus akun pengguna ini?')) return;

    try {
      await api.delete(`/users/${userId}`);
      fetchUsers();
    } catch (error) {
      if (isUsingDummy) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      } else {
        alert(error.response?.data?.message || 'Gagal menghapus pengguna.');
      }
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-500/15 text-blue-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Kelola Pengguna</h1>
            <p className="text-slate-400 text-sm">
              Atur hak akses (role) untuk Administrator, Organizer, dan Participant.
            </p>
          </div>
        </div>

        {isUsingDummy && (
          <div className="mb-6 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            Mode Pratinjau: Menampilkan data pengguna contoh karena API Laravel belum terhubung.
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-slate-400">Memuat daftar pengguna...</div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center text-slate-400">Tidak ada data pengguna.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4">Nama Lengkap</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map((u) => {
                    const currentRoleId =
                      u.role_id ||
                      (u.role?.name?.toLowerCase() === 'admin'
                        ? 1
                        : u.role?.name?.toLowerCase() === 'organizer'
                        ? 2
                        : 3);

                    return (
                      <tr key={u.id} className="hover:bg-slate-800/40">
                        <td className="px-6 py-4 font-medium text-white">{u.name}</td>
                        <td className="px-6 py-4 text-slate-300">{u.email}</td>
                        <td className="px-6 py-4">
                          <select
                            value={currentRoleId}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                          >
                            <option value={1}>Admin</option>
                            <option value={2}>Organizer</option>
                            <option value={3}>Participant</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleDelete(u.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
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