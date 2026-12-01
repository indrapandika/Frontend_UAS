'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Calendar, LogOut, User, Sparkles } from 'lucide-react';

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const pathname = usePathname();

  const navClass = (path) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
      pathname === path
        ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
    }`;

  return (
    <nav className="bg-slate-950/75 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Calendar className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            EventHub
          </span>
        </Link>

        {/* Menu Navigasi Berdasarkan Role */}
        <div className="hidden md:flex items-center gap-2">
          <Link href="/" className={navClass('/')}>
            Katalog Acara
          </Link>

          {user && role === 'participant' && (
            <>
              <Link href="/participant/registrations" className={navClass('/participant/registrations')}>
                Pendaftaran Saya
              </Link>
              <Link href="/participant/tickets" className={navClass('/participant/tickets')}>
                Tiket Saya
              </Link>
            </>
          )}

          {user && role === 'organizer' && (
            <>
              <Link href="/organizer/events" className={navClass('/organizer/events')}>
                Acara Saya
              </Link>
              <Link href="/organizer/events/create" className={navClass('/organizer/events/create')}>
                Buat Acara
              </Link>
              <Link href="/organizer/check-in" className={navClass('/organizer/check-in')}>
                Check-in
              </Link>
              <Link href="/organizer/reports" className={navClass('/organizer/reports')}>
                Laporan
              </Link>
            </>
          )}

          {user && role === 'admin' && (
            <>
              <Link href="/admin/users" className={navClass('/admin/users')}>
                Kelola User
              </Link>
              <Link href="/admin/categories" className={navClass('/admin/categories')}>
                Kategori Acara
              </Link>
            </>
          )}

          {role === 'checker' && (
            <Link
              href="/checker/events"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Tugas Check-in
            </Link>
          )}
        </div>

        {/* Info Profil & Tombol Auth */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition-colors"
                title="Pengaturan Profil"
              >
                <div className="w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm text-slate-200 font-medium hidden sm:inline max-w-[120px] truncate">
                  {user.name}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider rounded-md bg-blue-500/15 text-blue-400 border border-blue-500/30 uppercase">
                  {role}
                </span>
              </Link>

              <button
                onClick={logout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/25 rounded-xl transition-colors cursor-pointer"
                title="Keluar dari akun"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl shadow-lg shadow-blue-600/25 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Daftar</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}