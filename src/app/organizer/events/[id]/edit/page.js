'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ArrowLeft, Save, Upload, X } from 'lucide-react';

export default function EditEventPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [removePoster, setRemovePoster] = useState(false);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    organizer_id: '',
    title: '',
    category_id: '',
    event_datetime: '',
    quota: '100',
    status: 'published',
  });

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [catRes, eventRes] = await Promise.all([
          api.get('/categories'),
          api.get(`/events/${id}`),
        ]);

        const catData = catRes.data.data || catRes.data;
        if (Array.isArray(catData)) setCategories(catData);

        const ev = eventRes.data.data || eventRes.data;
        setFormData({
          organizer_id: String(ev.organizer_id || user?.user_id || ''),
          title: ev.title || '',
          category_id: String(ev.category_id || ''),
          event_datetime: ev.event_datetime ? ev.event_datetime.replace(' ', 'T').slice(0, 16) : '',
          quota: String(ev.quota || '100'),
          status: (ev.status || 'draft').toLowerCase(),
        });

        if (ev.poster_url) {
          setPosterPreview(ev.poster_url);
        }
      } catch (err) {
        setError('Gagal memuat data acara untuk diedit.');
        showToast('Gagal memuat data acara.', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchInitialData();
  }, [id, user, showToast]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showToast('Format file harus JPG, PNG, atau WEBP.', 'error');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran poster maksimal 2 MB.', 'error');
      return;
    }

    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
    setRemovePoster(false);
  };

  const handleRemovePoster = () => {
    setPosterFile(null);
    setPosterPreview('');
    setRemovePoster(true);
  };

  const formatDateTimeForLaravel = (value) => {
    if (!value) return '';
    const replaced = value.replace('T', ' ');
    return replaced.length === 16 ? `${replaced}:00` : replaced;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('_method', 'PUT'); // Method spoofing agar file terbaca oleh Laravel
      payload.append('organizer_id', String(formData.organizer_id || user?.user_id));
      payload.append('category_id', String(formData.category_id));
      payload.append('title', formData.title);
      payload.append('event_datetime', formatDateTimeForLaravel(formData.event_datetime));
      payload.append('quota', String(formData.quota));
      payload.append('status', formData.status);

      if (removePoster) {
        payload.append('remove_poster', '1');
      }
      if (posterFile) {
        payload.append('poster', posterFile);
      }

      await api.post(`/events/${id}`, payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast('Perubahan acara berhasil disimpan!', 'success');
      router.push('/organizer/events');
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || 'Gagal memperbarui acara.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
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
            Perbarui detail jadwal, kuota, status, atau ganti poster acara #{id}.
          </p>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center text-slate-400 animate-pulse">Memuat data acara...</div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Kelola Poster */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Poster / Banner Acara
                </label>

                {posterPreview ? (
                  <div className="space-y-2.5">
                    <div className="relative w-full max-w-[260px] mx-auto aspect-[210/297] rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                      <img
                        src={posterPreview}
                        alt="Pratinjau Poster A4"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemovePoster} // gunakan handleRemovePoster di halaman edit
                        className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-950/80 hover:bg-red-600 text-white transition-colors cursor-pointer"
                        title="Hapus poster"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Ganti Poster Baru</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl bg-slate-950/70 cursor-pointer transition-colors">
                    <Upload className="w-7 h-7 text-blue-400 mb-2" />
                    <span className="text-sm text-slate-300 font-medium">
                      Klik untuk unggah poster acara
                    </span>
                    <span className="text-xs text-slate-500 mt-1">
                      JPG, PNG, atau WEBP • Rasio A4 Portrait (210 × 297 mm), maks 2 MB
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Nama Acara</label>
                <input
                  type="text"
                  name="title"
                  maxLength={100}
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
                    required
                    value={formData.category_id}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat.category_id} value={cat.category_id}>
                        {cat.category_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Kapasitas Peserta (Kuota)
                  </label>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Tanggal & Waktu Pelaksanaan
                  </label>
                  <input
                    type="datetime-local"
                    name="event_datetime"
                    required
                    value={formData.event_datetime}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Status Acara</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 mt-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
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