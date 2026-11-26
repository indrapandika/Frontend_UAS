'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { User, Mail, Lock, Eye, EyeOff, Ticket, CalendarRange, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role_id: '3',
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await register({
        ...formData,
        role_id: Number(formData.role_id),
      });
      showToast('Akun berhasil dibuat! Silakan login.', 'success');
      router.push('/login');
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || 'Registrasi gagal. Periksa kembali data Anda.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-4 lg:mt-8">
      <div className="grid grid-cols-1 lg:grid-cols-5 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        {/* Kolom Kiri (3 Bagian): Form Registrasi */}
        <div className="lg:col-span-3 p-8 sm:p-10">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-1.5">
              Buat Akun Baru
            </h1>
            <p className="text-slate-400 text-sm">
              Pilih peran Anda dan mulai menjelajahi atau menyelenggarakan acara.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Kartu Pilihan Role Interaktif */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Daftar Sebagai</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role_id: '3' })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    formData.role_id === '3'
                      ? 'bg-blue-600/15 border-blue-500 text-white shadow-md shadow-blue-500/10'
                      : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Ticket className={`w-4 h-4 ${formData.role_id === '3' ? 'text-blue-400' : 'text-slate-500'}`} />
                    {formData.role_id === '3' && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                  </div>
                  <div className="text-sm font-semibold">Participant</div>
                  <div className="text-[11px] text-slate-400">Ikut acara & dapat tiket</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role_id: '2' })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    formData.role_id === '2'
                      ? 'bg-blue-600/15 border-blue-500 text-white shadow-md shadow-blue-500/10'
                      : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <CalendarRange className={`w-4 h-4 ${formData.role_id === '2' ? 'text-blue-400' : 'text-slate-500'}`} />
                    {formData.role_id === '2' && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                  </div>
                  <div className="text-sm font-semibold">Organizer</div>
                  <div className="text-[11px] text-slate-400">Buat & kelola kegiatan</div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Nama Lengkap</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 8 karakter"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Konfirmasi Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password_confirmation"
                    required
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    placeholder="Ulangi password"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 mt-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
            >
              {isSubmitting ? 'Mendaftarkan Akun...' : 'Buat Akun Sekarang'}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Sudah punya akun?{' '}
            <Link href="/login" className="text-blue-400 font-medium hover:underline">
              Login di sini
            </Link>
          </p>
        </div>

        {/* Kolom Kanan (2 Bagian): Keunggulan Sistem */}
        <div className="hidden lg:flex lg:col-span-2 flex-col justify-center p-10 bg-gradient-to-b from-blue-950/80 via-slate-900 to-slate-950 border-l border-slate-800/80 space-y-6">
          <h2 className="text-xl font-bold text-white">Satu Akun, Akses Terintegrasi</h2>
          <ul className="space-y-4 text-sm text-slate-300">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <span>Pantau ketersediaan kuota kursi secara real-time sebelum mendaftar.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <span>Tiket digital ber-QR Code terbit otomatis begitu disetujui penyelenggara.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <span>Dashboard khusus Organizer untuk mengelola peserta & laporan kehadiran.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}