'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { FolderPlus, Trash2, Tag } from 'lucide-react';

export default function ManageCategoriesPage() {
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories');
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setCategories(data);
    } catch (error) {
      showToast('Gagal memuat daftar kategori dari server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    setSubmitting(true);
    try {
      await api.post('/categories', { category_name: newCategory.trim() });
      showToast(`Kategori "${newCategory.trim()}" berhasil ditambahkan.`, 'success');
      setNewCategory('');
      fetchCategories();
    } catch (error) {
      const errors = error.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : error.response?.data?.message || 'Gagal menambahkan kategori.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId, categoryName) => {
    if (!window.confirm(`Yakin ingin menghapus kategori "${categoryName}"?`)) return;

    try {
      await api.delete(`/categories/${categoryId}`);
      showToast(`Kategori "${categoryName}" berhasil dihapus.`, 'success');
      fetchCategories();
    } catch (error) {
      showToast(error.response?.data?.message || 'Gagal menghapus kategori.', 'error');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Kelola Kategori Acara</h1>
          <p className="text-slate-400 text-sm">
            Tambahkan atau hapus kategori yang tersedia saat penyelenggara membuat acara.
          </p>
        </div>

        {/* Form Tambah Kategori */}
        <form
          onSubmit={handleAddCategory}
          className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-3 shadow-xl"
        >
          <input
            type="text"
            maxLength={50}
            required
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Nama kategori baru (misal: Teknologi, Seminar, Workshop)..."
            className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            <span>{submitting ? 'Menyimpan...' : 'Tambah Kategori'}</span>
          </button>
        </form>

        {/* Tabel Daftar Kategori */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-10 text-center text-slate-400 animate-pulse">
              Memuat daftar kategori...
            </div>
          ) : categories.length === 0 ? (
            <div className="p-10 text-center text-slate-400">Belum ada kategori acara.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Nama Kategori</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {categories.map((cat) => (
                  <tr key={cat.category_id} className="hover:bg-slate-800/40">
                    <td className="px-6 py-4 text-slate-400">#{cat.category_id}</td>
                    <td className="px-6 py-4 font-medium text-white flex items-center gap-2.5">
                      <Tag className="w-4 h-4 text-blue-400" />
                      <span>{cat.category_name}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(cat.category_id, cat.category_name)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}