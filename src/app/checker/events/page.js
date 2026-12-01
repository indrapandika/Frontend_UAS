'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { QrCode, Calendar, Users, ArrowRight } from 'lucide-react';

export default function CheckerEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignedEvents = async () => {
      try {
        const res = await api.get('/checker/events');
        setEvents(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        showToast('Gagal memuat daftar acara yang ditugaskan.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedEvents();
  }, [showToast]);

  return (
    <ProtectedRoute allowedRoles={['checker']}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Dashboard Petugas Checker
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Pilih acara di bawah ini untuk memindai QR Code tiket peserta dan memantau jumlah kehadiran secara langsung.
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 animate-pulse">
            Memuat daftar penugasan acara...
          </div>
        ) : events.length === 0 ? (
          <div className="p-10 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-2">
            <QrCode className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-slate-300 font-semibold">Belum ada acara yang ditugaskan</p>
            <p className="text-xs text-slate-500">
              Hubungi Organizer acara untuk menugaskan email akun Anda ke daftar Checker acara.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map((ev) => {
              const rate =
                ev.total_tickets > 0
                  ? Math.round((ev.checked_in_count / ev.total_tickets) * 100)
                  : 0;

              return (
                <div
                  key={ev.event_id}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xl"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30">
                        {ev.category_name || 'Acara'}
                      </span>
                      <span className="text-xs text-slate-400 capitalize">
                        Status: {ev.status}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-white">{ev.title}</h2>

                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      <span>{ev.event_datetime}</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-emerald-400" />
                          Peserta Masuk
                        </span>
                        <span className="font-bold text-white">
                          {ev.checked_in_count} / {ev.total_tickets} Tiket ({rate}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/checker/events/${ev.slug}`}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Buka Scanner & Live Counter</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}