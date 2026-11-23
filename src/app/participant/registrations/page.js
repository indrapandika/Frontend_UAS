'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';

const DUMMY_REGISTRATIONS = [
  {
    id: 101,
    status: 'Approved',
    created_at: '2026-11-20',
    event: {
      id: 1,
      title: 'Technology Innovation Seminar 2026',
      date: '2026-12-20 09:00:00',
      location: 'Auditorium Undiksha, Singaraja',
    },
  },
  {
    id: 102,
    status: 'Pending',
    created_at: '2026-11-22',
    event: {
      id: 2,
      title: 'Workshop Fullstack Laravel & React',
      date: '2026-12-27 13:00:00',
      location: 'Lab Komputer FTK',
    },
  },
];

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUsingDummy, setIsUsingDummy] = useState(false);

  const fetchRegistrations = async () => {
    try {
      const res = await api.get('/my-registrations');
      const data = res.data.data || res.data;
      setRegistrations(Array.isArray(data) ? data : DUMMY_REGISTRATIONS);
    } catch (error) {
      setRegistrations(DUMMY_REGISTRATIONS);
      setIsUsingDummy(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleCancel = async (registrationId) => {
    if (!window.confirm('Yakin ingin membatalkan pendaftaran acara ini?')) return;

    try {
      await api.delete(`/registrations/${registrationId}`);
      fetchRegistrations();
    } catch (error) {
      // Update state lokal jika sedang mode pratinjau dummy
      if (isUsingDummy) {
        setRegistrations((prev) =>
          prev.map((item) =>
            item.id === registrationId ? { ...item, status: 'Cancelled' } : item
          )
        );
      } else {
        alert(error.response?.data?.message || 'Gagal membatalkan pendaftaran.');
      }
    }
  };

  const statusBadge = (status) => {
    const normalized = status?.toLowerCase();
    if (normalized === 'approved' || normalized === 'confirmed') {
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

        {isUsingDummy && (
          <div className="mb-6 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            Mode Pratinjau: Menampilkan data pendaftaran contoh karena API Laravel belum terhubung.
          </div>
        )}

        {loading ? (
          <div className="text-slate-400 py-12 text-center">Memuat riwayat pendaftaran...</div>
        ) : registrations.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
            <p className="text-slate-400 mb-4">Anda belum mendaftar ke acara mana pun.</p>
            <Link
              href="/"
              className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg"
            >
              Cari Acara Sekarang
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => {
              const statusLower = reg.status?.toLowerCase();
              const isApproved = statusLower === 'approved' || statusLower === 'confirmed';
              const canCancel = statusLower === 'pending' || isApproved;

              return (
                <div
                  key={reg.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${statusBadge(
                          reg.status
                        )}`}
                      >
                        {reg.status}
                      </span>
                      <span className="text-xs text-slate-500">ID Pendaftaran: #{reg.id}</span>
                    </div>

                    <h2 className="text-lg font-bold text-white mb-2">
                      {reg.event?.title || 'Nama Acara'}
                    </h2>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-blue-400" />
                        {reg.event?.date || '-'}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-blue-400" />
                        {reg.event?.location || '-'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {isApproved && (
                      <Link
                        href="/participant/tickets"
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        <Ticket className="w-4 h-4" />
                        <span>Lihat Tiket</span>
                      </Link>
                    )}

                    {canCancel && (
                      <button
                        onClick={() => handleCancel(reg.id)}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-medium rounded-lg transition-colors cursor-pointer"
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