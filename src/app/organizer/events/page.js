'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Plus, Users, Trash2, Calendar, Edit3 } from 'lucide-react';

export default function OrganizerEventsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await api.get('/events?manage=1');
      const data = res.data.data || res.data;
      const list = Array.isArray(data) ? data : [];

      // Filter hanya acara milik organizer yang sedang login
      const myEvents = user?.user_id
        ? list.filter((ev) => Number(ev.organizer_id) === Number(user.user_id))
        : list;

      setEvents(myEvents);
    } catch (error) {
      showToast('Gagal memuat daftar acara dari server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (user) fetchEvents();
  }, [user, fetchEvents]);

  const handleDelete = async (eventId) => {
    if (!window.confirm('Yakin ingin menghapus acara ini secara permanen?')) return;

    try {
      await api.delete(`/events/${eventId}`);
      showToast('Acara berhasil dihapus.', 'success');
      fetchEvents();
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Gagal menghapus acara. Pastikan tidak ada pendaftar yang masih terikat.',
        'error'
      );
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Acara Saya</h1>
            <p className="text-slate-400 text-sm">
              Kelola jadwal acara, kuota peserta, dan verifikasi pendaftaran.
            </p>
          </div>

          <Link
            href="/organizer/events/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Acara Baru</span>
          </Link>
        </div>

        {loading ? (
          <div className="text-slate-400 py-12 text-center animate-pulse">Memuat daftar acara...</div>
        ) : events.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
            Anda belum memiliki acara. Klik tombol <strong>Buat Acara Baru</strong> untuk memulai.
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div
                key={event.event_id}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 aspect-[210/297] rounded-lg overflow-hidden bg-slate-950 border border-slate-800 shrink-0 hidden sm:flex items-center justify-center">
                    {event.poster_url ? (
                      <img
                        src={event.poster_url}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[9px] text-slate-600 uppercase text-center px-1">A4</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-md bg-blue-500/15 text-blue-400 border border-blue-500/30">
                      {event.category?.category_name || `Kategori #${event.category_id}`}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-md bg-slate-800 text-slate-300 capitalize">
                      {event.status || 'draft'}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white">{event.title}</h2>

                  <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      {event.event_datetime}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-blue-400" />
                      Pendaftar: {event.registrations_count || 0} / {event.quota}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    href={`/organizer/events/${event.event_id}`}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-sm font-medium rounded-xl transition-colors"
                  >
                    <Users className="w-4 h-4" />
                    <span>Kelola Pendaftar</span>
                  </Link>

                  <Link
                    href={`/organizer/events/${event.event_id}/edit`}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-xl transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit</span>
                  </Link>

                  <Link
                    href={`/organizer/events/${event.event_id}/checkers`}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition-colors">
                    Checker
                  </Link>

                  <button
                    onClick={() => handleDelete(event.event_id)}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-medium rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}