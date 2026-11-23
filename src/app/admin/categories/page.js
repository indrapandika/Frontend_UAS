'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { FolderPlus, Trash2, Tag } from 'lucide-react';

const DUMMY_CATEGORIES = [
  { id: 1, name: 'Seminar' },
  { id: 2, name: 'Workshop' },
  { id: 3, name: 'Kompetisi' },
  { id: 4, name: 'Konferensi' },
];

export default function ManageCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isUsingDummy, setIsUsingDummy] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      const data = res.data.data || res.data;
      setCategories(Array.isArray(data) ? data : DUMMY_CATEGORIES);
    } catch (error) {
      setCategories(DUMMY_CATEGORIES);
      setIsUsingDummy(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    setSubmitting(true);
    try {
      await api.post('/categories', { name: newCategory.trim() });
      setNewCategory('');
      fetchCategories();
    } catch (error) {
      if (isUsingDummy) {
        setCategories((prev) => [
          ...prev,
          { id: Date.now(), name: newCategory.trim() },
        ]);
        setNewCategory('');
      } else {
        alert(error.response?.data?.message || 'Gagal menambahkan kategori.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm('Yakin ingin menghapus kategori ini?')) return;

    try {
      await api.delete(`/categories/${categoryId}`);
      fetchCategories();
    } catch (error) {
      if (isUsingDummy) {
        setCategories((prev) => prev.filter((item) => item.id !== categoryId));
      } else {
        alert(error.response?.data?.message || 'Gagal menghapus kategori.');
      }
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

        {isUsingDummy && (
          <div className="mb-6 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            Mode Pratinjau: Menampilkan data kategori contoh karena API Laravel belum terhubung.
          </div>
        )}

        {/* Form Tambah Kategori */}
        <form
          onSubmit={handleAddCategory}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            required
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Nama kategori baru (misal: Pameran, Webinar)..."
            className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            <span>{submitting ? 'Menyimpan...' : 'Tambah Kategori'}</span>
          </button>
        </form>

        {/* Tabel Daftar Kategori */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-slate-400">Memuat daftar kategori...</div>
          ) : categories.length === 0 ? (
            <div className="p-10 text-center text-slate-400">Belum ada kategori acara.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">Nama Kategori</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-800/40">
                    <td className="px-6 py-4 font-medium text-white flex items-center gap-2.5">
                      <Tag className="w-4 h-4 text-blue-400" />
                      <span>{cat.name}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(cat.id)}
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