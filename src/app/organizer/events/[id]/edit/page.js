'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ArrowLeft, Save, Upload, X, Plus, Trash2, Music } from 'lucide-react';

export default function EditEventPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [existingImages, setExistingImages] = useState([]); // [{ path, url }]
  const [newImages, setNewImages] = useState([]); // [{ file, preview }]
  const [presales, setPresales] = useState([]);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    organizer_id: '',
    title: '',
    description: '',
    price: '0',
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
          description: ev.description || '',
          price: String(ev.price ?? 0),
          category_id: String(ev.category_id || ''),
          event_datetime: ev.event_datetime ? ev.event_datetime.replace(' ', 'T').slice(0, 16) : '',
          quota: String(ev.quota || '100'),
          status: (ev.status || 'draft').toLowerCase(),
        });

        if (Array.isArray(ev.images) && Array.isArray(ev.images_url)) {
          setExistingImages(
            ev.images.map((path, idx) => ({
              path,
              url: ev.images_url[idx] || '',
            }))
          );
        }

        if (Array.isArray(ev.presales)) {
          setPresales(
            ev.presales.map((tier) => ({
              name: tier.name || '',
              price: String(tier.price ?? 0),
              starts_at: tier.starts_at ? tier.starts_at.replace(' ', 'T').slice(0, 16) : '',
              ends_at: tier.ends_at ? tier.ends_at.replace(' ', 'T').slice(0, 16) : '',
              quota: tier.quota ? String(tier.quota) : '',
            }))
          );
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

  const isMusicSelected = useMemo(() => {
    const selected = categories.find(
      (cat) => String(cat.category_id) === String(formData.category_id)
    );
    if (!selected?.category_name) return false;
    const name = selected.category_name.toLowerCase();
    return name.includes('musik') || name.includes('music');
  }, [categories, formData.category_id]);

  const totalImages = existingImages.length + newImages.length;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    const remainingSlots = 6 - totalImages;

    if (remainingSlots <= 0) {
      showToast('Maksimal 6 gambar per acara.', 'error');
      return;
    }

    const accepted = [];
    for (const file of files.slice(0, remainingSlots)) {
      if (!validTypes.includes(file.type)) {
        showToast(`File ${file.name} harus JPG, PNG, atau WEBP.`, 'error');
        continue;
      }
      if (file.size > 2 * 1024 * 1024) {
        showToast(`Ukuran ${file.name} melebihi 2 MB.`, 'error');
        continue;
      }
      accepted.push({ file, preview: URL.createObjectURL(file) });
    }

    if (accepted.length > 0) {
      setNewImages((prev) => [...prev, ...accepted]);
    }
    e.target.value = '';
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const removeNewImage = (index) => {
    setNewImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addPresaleTier = () => {
    const nextNumber = presales.length + 1;
    setPresales((prev) => [
      ...prev,
      { name: `Presale ${nextNumber}`, price: '', starts_at: '', ends_at: '', quota: '' },
    ]);
  };

  const updatePresaleTier = (index, field, value) => {
    setPresales((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removePresaleTier = (index) => {
    setPresales((prev) => prev.filter((_, idx) => idx !== index));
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
      payload.append('_method', 'PUT');
      payload.append('organizer_id', String(formData.organizer_id || user?.user_id));
      payload.append('category_id', String(formData.category_id));
      payload.append('title', formData.title);
      payload.append('description', formData.description);
      payload.append('price', String(formData.price || 0));
      payload.append('event_datetime', formatDateTimeForLaravel(formData.event_datetime));
      payload.append('quota', String(formData.quota));
      payload.append('status', formData.status);

      // Sinkronisasi multi-image (file lama yang dipertahankan + file baru)
      payload.append('sync_images', '1');
      existingImages.forEach((img) => {
        payload.append('existing_images[]', img.path);
      });
      newImages.forEach((img) => {
        payload.append('images[]', img.file);
      });

      // Sinkronisasi presale khusus Musik
      if (isMusicSelected) {
        payload.append('sync_presales', '1');
        const formattedPresales = presales.map((tier) => ({
          name: tier.name,
          price: Number(tier.price || 0),
          starts_at: formatDateTimeForLaravel(tier.starts_at),
          ends_at: formatDateTimeForLaravel(tier.ends_at),
          quota: tier.quota ? Number(tier.quota) : null,
        }));
        payload.append('presales', JSON.stringify(formattedPresales));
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
      <div className="max-w-3xl mx-auto">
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
            Perbarui detail acara, galeri poster A4, harga, deskripsi, dan sesi presale.
          </p>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center text-slate-400 animate-pulse">Memuat data acara...</div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Kelola Multi-Image */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Galeri Poster / Foto Acara ({totalImages}/6)
                </label>

                {totalImages > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                    {existingImages.map((img, idx) => (
                      <div
                        key={img.path}
                        className="relative aspect-[210/297] rounded-xl overflow-hidden border border-slate-700 bg-slate-950"
                      >
                        <img src={img.url} alt={`Poster ${idx + 1}`} className="w-full h-full object-cover" />
                        {idx === 0 && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-600 text-white">
                            Cover Utama
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeExistingImage(idx)}
                          className="absolute top-2 right-2 p-1 rounded-lg bg-slate-950/80 hover:bg-red-600 text-white transition-colors cursor-pointer"
                          title="Hapus gambar"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    {newImages.map((img, idx) => (
                      <div
                        key={img.preview}
                        className="relative aspect-[210/297] rounded-xl overflow-hidden border border-emerald-500/60 bg-slate-950"
                      >
                        <img src={img.preview} alt="Poster Baru" className="w-full h-full object-cover" />
                        <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-600 text-white">
                          Baru
                        </span>
                        <button
                          type="button"
                          onClick={() => removeNewImage(idx)}
                          className="absolute top-2 right-2 p-1 rounded-lg bg-slate-950/80 hover:bg-red-600 text-white transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {totalImages < 6 && (
                  <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl bg-slate-950/70 cursor-pointer transition-colors">
                    <Upload className="w-6 h-6 text-blue-400 mb-1" />
                    <span className="text-sm text-slate-300 font-medium">
                      Tambah gambar baru ({totalImages}/6)
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFilesChange}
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

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Deskripsi Acara
                </label>
                <textarea
                  name="description"
                  rows={4}
                  required
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    Harga Reguler / OTS (Rp)
                  </label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    required
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Kapasitas Kuota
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

              {/* Panel Presale Khusus Musik */}
              {isMusicSelected && (
                <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/30 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                        <Music className="w-4 h-4" />
                        <span>Pengaturan Sesi Presale (Khusus Kategori Musik)</span>
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Saat waktu Presale 1 berakhir, harga & label otomatis pindah ke Presale 2.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addPresaleTier}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold rounded-lg border border-amber-500/40 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Presale</span>
                    </button>
                  </div>

                  {presales.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Belum ada sesi presale.</p>
                  ) : (
                    <div className="space-y-3">
                      {presales.map((tier, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-400 uppercase">
                              Sesi #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removePresaleTier(idx)}
                              className="text-xs text-red-400 hover:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs text-slate-400 mb-1">Nama Sesi</label>
                              <input
                                type="text"
                                required
                                value={tier.name}
                                onChange={(e) => updatePresaleTier(idx, 'name', e.target.value)}
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-slate-400 mb-1">Harga (Rp)</label>
                              <input
                                type="number"
                                min="0"
                                required
                                value={tier.price}
                                onChange={(e) => updatePresaleTier(idx, 'price', e.target.value)}
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-slate-400 mb-1">Kuota (Opsional)</label>
                              <input
                                type="number"
                                min="1"
                                value={tier.quota}
                                onChange={(e) => updatePresaleTier(idx, 'quota', e.target.value)}
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs text-slate-400 mb-1">Waktu Mulai</label>
                              <input
                                type="datetime-local"
                                required
                                value={tier.starts_at}
                                onChange={(e) => updatePresaleTier(idx, 'starts_at', e.target.value)}
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-slate-400 mb-1">Waktu Berakhir</label>
                              <input
                                type="datetime-local"
                                required
                                value={tier.ends_at}
                                onChange={(e) => updatePresaleTier(idx, 'ends_at', e.target.value)}
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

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