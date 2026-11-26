'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Calendar, User, Ticket, XCircle, Tag } from 'lucide-react';

export default function MyRegistrationsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRegistrations = useCallback(async () => {
    try {
      const res = await api.get('/registrations');
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];

      const myRegs = user?.user_id
        ? data.filter((item) => Number(item.user_id) === Number(user.user_id))
        : [];

      setRegistrations(myRegs);
    } catch (error) {
      showToast('Gagal memuat riwayat pendaftaran dari server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (user) fetchRegistrations();
  }, [user, fetchRegistrations]);

  const handleCancel = async (reg) => {
    if (!window.confirm('Yakin ingin membatalkan pendaftaran acara ini?')) return;

    try {
      await api.put(`/registrations/${reg.registration_id}`, {
        event_id: Number(reg.event_id),
        user_id: Number(reg.user_id),
        status: 'cancelled',
      });
      showToast('Pendaftaran berhasil dibatalkan.', 'success');
      fetchRegistrations();
    } catch (error) {
      showToast(error.response?.data?.message || 'Gagal membatalkan pendaftaran.', 'error');
    }
  };

  const statusBadge = (status) => {
    const normalized = status?.toLowerCase();
    if (normalized === 'approved') {
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    }
    if (normalized === 'rejected' || normalized === 'cancelled') {
      return 'bg-red-500/15 text-red-400 border-red-500/30';
    }
    return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  };

  return (
    <ProtectedRoute allowedRoles={['participant']}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Pendaftaran Saya</h1>
          <p className="text-slate-400 text-sm">
            Pantau status verifikasi pendaftaran acara yang Anda ikuti.
          </p>
        </div>

        {loading ? (
          <div className="text-slate-400 py-12 text-center animate-pulse">
            Memuat riwayat pendaftaran...
          </div>
        ) : registrations.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
            <p className="text-slate-400 mb-4">Anda belum mendaftar ke acara mana pun.</p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors"
            >
              Cari Acara Sekarang
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => {
              const statusLower = reg.status?.toLowerCase() || 'pending';
              const isApproved = statusLower === 'approved';
              const canCancel = statusLower === 'pending' || isApproved;

              return (
                <div
                  key={reg.registration_id}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-2">
                      <span
                        className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border capitalize ${statusBadge(
                          reg.status
                        )}`}
                      >
                        {statusLower}
                      </span>
                      {reg.event?.category?.category_name && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          <Tag className="w-3 h-3" />
                          {reg.event.category.category_name}
                        </span>
                      )}
                      <span className="text-xs text-slate-500">
                        ID Pendaftaran: #{reg.registration_id}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-white mb-2">
                      {reg.event?.title || `Acara #${reg.event_id}`}
                    </h2>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-blue-400" />
                        {reg.event?.event_datetime || '-'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <User className="w-4 h-4 text-blue-400" />
                        Penyelenggara: {reg.event?.organizer?.name || '-'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {isApproved && (
                      <Link
                        href="/participant/tickets"
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors"
                      >
                        <Ticket className="w-4 h-4" />
                        <span>Lihat Tiket</span>
                      </Link>
                    )}

                    {canCancel && (
                      <button
                        onClick={() => handleCancel(reg)}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-medium rounded-xl transition-colors cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Batalkan</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}