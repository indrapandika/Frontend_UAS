'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { ArrowLeft } from 'lucide-react';

const DUMMY_CATEGORIES = [
  { id: 1, name: 'Seminar' },
  { id: 2, name: 'Workshop' },
  { id: 3, name: 'Kompetisi' },
  { id: 4, name: 'Konferensi' },
];

export default function CreateEventPage() {
  const router = useRouter();
  const [categories, setCategories] = useState(DUMMY_CATEGORIES);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '1',
    location: '',
    date: '',
    registration_deadline: '',
    quota: '100',
    status: 'Published',
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        const data = res.data.data || res.data;
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
          setFormData((prev) => ({ ...prev, category_id: String(data[0].id) }));
        }
      } catch (err) {
        // Tetap gunakan DUMMY_CATEGORIES jika API belum siap
      }
    };

    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await api.post('/events', {
        ...formData,
        category_id: Number(formData.category_id),
        quota: Number(formData.quota),
      });
      router.push('/organizer/events');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan acara. Pastikan server API aktif dan data valid.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <div className="max-w-2xl mx-auto">
        <Link
          href="/organizer/events"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Acara</span>
        </Link>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Buat Acara Baru</h1>
          <p className="text-slate-400 text-sm mb-6">
            Lengkapi detail informasi penyelenggaraan acara Anda.
          </p>

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Nama Acara</label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="Contoh: Seminar Nasional Teknologi Web"
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Kategori</label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Kapasitas Peserta</label>
                <input
                  type="number"
                  name="quota"
                  min="1"
                  required
                  value={formData.quota}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Lokasi Acara</label>
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                placeholder="Auditorium / Link Zoom"
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Tanggal & Waktu Pelaksanaan
                </label>
                <input
                  type="datetime-local"
                  name="date"
                  required
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Batas Pendaftaran
                </label>
                <input
                  type="datetime-local"
                  name="registration_deadline"
                  required
                  value={formData.registration_deadline}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Status Publikasi</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Published">Published (Tampilkan ke Peserta)</option>
                <option value="Draft">Draft (Simpan Sementara)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Deskripsi Acara</label>
              <textarea
                name="description"
                rows="4"
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Jelaskan detail kegiatan, pembicara, atau syarat peserta..."
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan & Publikasikan Acara'}
            </button>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}