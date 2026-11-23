'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Plus, Users, Trash2, Calendar, MapPin } from 'lucide-react';

const DUMMY_ORGANIZER_EVENTS = [
  {
    id: 1,
    title: 'Technology Innovation Seminar 2026',
    category: { name: 'Seminar' },
    location: 'Auditorium Undiksha, Singaraja',
    date: '2026-12-20 09:00:00',
    quota: 100,
    registered_count: 72,
    status: 'Published',
  },
  {
    id: 2,
    title: 'Workshop Fullstack Laravel & React',
    category: { name: 'Workshop' },
    location: 'Lab Komputer FTK',
    date: '2026-12-27 13:00:00',
    quota: 50,
    registered_count: 50,
    status: 'Draft',
  },
];

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUsingDummy, setIsUsingDummy] = useState(false);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      const data = res.data.data || res.data;
      setEvents(Array.isArray(data) ? data : DUMMY_ORGANIZER_EVENTS);
    } catch (error) {
      setEvents(DUMMY_ORGANIZER_EVENTS);
      setIsUsingDummy(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (eventId) => {
    if (!window.confirm('Yakin ingin menghapus acara ini?')) return;

    try {
      await api.delete(`/events/${eventId}`);
      fetchEvents();
    } catch (error) {
      if (isUsingDummy) {
        setEvents((prev) => prev.filter((item) => item.id !== eventId));
      } else {
        alert(error.response?.data?.message || 'Gagal menghapus acara.');
      }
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
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Acara Baru</span>
          </Link>
        </div>

        {isUsingDummy && (
          <div className="mb-6 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            Mode Pratinjau: Menampilkan data acara contoh karena API Laravel belum terhubung.
          </div>
        )}

        {loading ? (
          <div className="text-slate-400 py-12 text-center">Memuat daftar acara...</div>
        ) : events.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-400">
            Anda belum memiliki acara. Klik tombol <strong>Buat Acara Baru</strong> untuk memulai.
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-md bg-blue-500/15 text-blue-400 border border-blue-500/30">
                      {event.category?.name || 'Umum'}
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-md bg-slate-800 text-slate-300">
                      {event.status || 'Published'}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white">{event.title}</h2>

                  <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      {event.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-blue-400" />
                      {event.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-blue-400" />
                      Pendaftar: {event.registered_count || 0} / {event.quota}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    href={`/organizer/events/${event.id}`}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-sm font-medium rounded-lg transition-colors"
                  >
                    <Users className="w-4 h-4" />
                    <span>Kelola Pendaftar</span>
                  </Link>

                  <Link
                    href={`/organizer/events/${event.id}/edit`}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(event.id)}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-medium rounded-lg transition-colors cursor-pointer"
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