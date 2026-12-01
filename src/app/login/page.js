'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Ticket, ShieldCheck } from 'lucide-react';

import ReCAPTCHA from 'react-google-recaptcha';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Di dalam komponen:
// const recaptchaRef = useRef(null);
// const [captchaToken, setCaptchaToken] = useState('');

 const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Cek CAPTCHA dulu SEBELUM setIsSubmitting(true) agar tombol tidak macet
    // if (!captchaToken) {
    //   const msg = 'Silakan centang verifikasi CAPTCHA terlebih dahulu.';
    //   setError(msg);
    //   showToast(msg, 'error');
    //   return;
    // }

    setIsSubmitting(true);

    try {
      // await login(email, password, captchaToken);
      await login(email, password);
      showToast('Selamat datang kembali! Login berhasil.', 'success');
    } catch (err) {
      console.error('Detail Login Error:', err); // Muncul di Inspect -> Console

      // Wajib reset karena token reCAPTCHA hanya berlaku 1x pakai
      // recaptchaRef.current?.reset();
      // setCaptchaToken('');

      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || err.message || 'Proses gagal. Silakan coba lagi.';

      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-6 lg:mt-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        {/* Kolom Kiri: Form Login */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 mb-3">
              Portal Autentikasi
            </span>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Selamat Datang</h1>
            <p className="text-slate-400 text-sm">
              Masuk untuk mengelola acara, memantau status pendaftaran, atau mengakses tiket digital Anda.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Alamat Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk Sekarang'}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>

                        <div className="flex justify-center py-1">
              {/* <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
                theme="dark"
                onChange={(token) => setCaptchaToken(token || '')}
                onExpired={() => setCaptchaToken('')}
              /> */}
            </div>
          </form>

          <p className="mt-8 text-center text-sm text-slate-400">
            Belum memiliki akun?{' '}
            <Link href="/register" className="text-blue-400 font-medium hover:text-blue-300 hover:underline">
              Daftar gratis di sini
            </Link>
          </p>
        </div>

        {/* Kolom Kanan: Visual Showcase */}
        <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-blue-950/90 via-slate-900 to-slate-950 border-l border-slate-800/80 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-blue-300 mb-6">
              <ShieldCheck className="w-4 h-4" />
              <span>Terintegrasi dengan Laravel Sanctum</span>
            </div>
            <h2 className="text-2xl font-bold text-white leading-snug mb-3">
              Kelola & Ikuti Acara Kampus dalam Satu Platform
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Dari publikasi seminar, verifikasi kuota otomatis, hingga penerbitan tiket QR Code untuk check-in instan.
            </p>
          </div>

          {/* Kartu Ilustrasi Tiket Melayang */}
          <div className="relative z-10 bg-slate-950/80 backdrop-blur-md border border-blue-500/30 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider uppercase text-blue-400">
                Preview E-Ticket
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Verified QR
              </span>
            </div>
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-xl bg-blue-500/15 text-blue-400">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Technology Innovation Seminar</div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">ID: EVT-2026-0001</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}