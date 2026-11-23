'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { ArrowLeft, Save } from 'lucide-react';

const DUMMY_CATEGORIES = [
  { id: 1, name: 'Seminar' },
  { id: 2, name: 'Workshop' },
  { id: 3, name: 'Kompetisi' },
  { id: 4, name: 'Konferensi' },
];

export default function EditEventPage() {
  const { id } = useParams();
  const router = useRouter();
  const { showToast } = useToast();

  const [categories, setCategories] = useState(DUMMY_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    const fetchInitialData = async () => {
      try {
        const [catRes, eventRes] = await Promise.allSettled([
          api.get('/categories'),
          api.get(`/events/${id}`),
        ]);

        if (catRes.status === 'fulfilled') {
          const catData = catRes.value.data.data || catRes.value.data;
          if (Array.isArray(catData) && catData.length > 0) setCategories(catData);
        }

        if (eventRes.status === 'fulfilled') {
          const ev = eventRes.value.data.data || eventRes.value.data;
          setFormData({
            title: ev.title || '',
            description: ev.description || '',
            category_id: String(ev.category_id || ev.category?.id || '1'),
            location: ev.location || '',
            date: ev.date ? ev.date.replace(' ', 'T').slice(0, 16) : '',
            registration_deadline: ev.registration_deadline
              ? ev.registration_deadline.replace(' ', 'T').slice(0, 16)
              : '',
            quota: String(ev.quota || '100'),
            status: ev.status || 'Published',
          });
        } else {
          // Fallback data dummy saat mode pratinjau
          setFormData({
            title: 'Technology Innovation Seminar 2026',
            description: 'Seminar nasional membahas tren kecerdasan buatan dan pengembangan aplikasi web modern.',
            category_id: '1',
            location: 'Auditorium Undiksha, Singaraja',
            date: '2026-12-20T09:00',
            registration_deadline: '2026-12-18T23:59',
            quota: '100',
            status: 'Published',
          });
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchInitialData();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await api.put(`/events/${id}`, {
        ...formData,
        category_id: Number(formData.category_id),
        quota: Number(formData.quota),
      });
      showToast('Perubahan acara berhasil disimpan!', 'success');
      router.push('/organizer/events');
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Gagal memperbarui acara. Pastikan API Laravel terhubung.',
        'error'
      );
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

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 shadow-xl">
          <h1 className="text-2xl font-bold text-white mb-1">Edit Informasi Acara</h1>
          <p className="text-slate-400 text-sm mb-6">
            Perbarui detail jadwal, kuota, atau status publikasi acara #{id}.
          </p>

          {loading ? (
            <div className="py-10 text-center text-slate-400 animate-pulse">Memuat data acara...</div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Nama Acara</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Kategori</label>
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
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
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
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
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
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
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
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
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Status Acara</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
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
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}