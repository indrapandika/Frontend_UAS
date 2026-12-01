'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { ArrowLeft, UserPlus, Trash2, ShieldCheck, Mail, User, KeyRound } from 'lucide-react';

export default function EventCheckersPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [eventInfo, setEventInfo] = useState(null);
  const [checkers, setCheckers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const fetchCheckers = useCallback(async () => {
    try {
      const res = await api.get(`/events/${id}/checkers`);
      setEventInfo(res.data.event);
      setCheckers(res.data.checkers || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memuat daftar checker acara.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    if (id) fetchCheckers();
  }, [id, fetchCheckers]);

  const handleAddChecker = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await api.post(`/events/${id}/checkers`, formData);
      showToast(res.data.message || 'Checker berhasil ditambahkan!', 'success');
      setFormData({ name: '', email: '', password: '' });
      fetchCheckers();
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || 'Gagal menambahkan checker.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveChecker = async (checker) => {
    if (!confirm(`Cabut penugasan "${checker.name}" dari acara ini?`)) return;

    try {
      await api.delete(`/events/${id}/checkers/${checker.user_id}`);
      showToast('Penugasan checker berhasil dicabut.', 'success');
      fetchCheckers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mencabut checker.', 'error');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/organizer/events"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Acara</span>
        </Link>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Kelola Petugas Checker
              </span>
              <h1 className="text-2xl font-bold text-white">
                {eventInfo?.title || `Acara #${id}`}
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Checker hanya dapat memindai QR tiket dan melihat jumlah kehadiran acara ini tanpa hak edit.
              </p>
            </div>
          </div>

          {/* Form Tambah / Tugaskan Checker */}
          <form
            onSubmit={handleAddChecker}
            className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4 mb-8"
          >
            <div>
              <h2 className="text-sm font-bold text-white">Tambah atau Tugaskan Checker</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Isi Nama, Email, & Password untuk membuat akun Checker baru. Jika email Checker sudah ada, cukup masukkan Email saja.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Email Checker *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="checker.gate1@kampus.ac.id"
                    className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Nama Petugas (Akun Baru)</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Panitia Gate A"
                    className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Password Awal (Akun Baru)</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Memproses...' : 'Tugaskan Checker'}</span>
            </button>
          </form>

          {/* Daftar Checker Aktif */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-200">
              Daftar Checker Bertugas ({checkers.length})
            </h2>

            {loading ? (
              <p className="text-sm text-slate-400 animate-pulse py-4">Memuat daftar checker...</p>
            ) : checkers.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-800 text-center text-sm text-slate-500">
                Belum ada checker yang ditugaskan untuk acara ini.
              </div>
            ) : (
              <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/60">
                {checkers.map((checker) => (
                  <div
                    key={checker.user_id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-white text-sm">{checker.name}</div>
                      <div className="text-xs text-slate-400">{checker.email}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveChecker(checker)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold cursor-pointer self-start sm:self-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Cabut Tugas</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}