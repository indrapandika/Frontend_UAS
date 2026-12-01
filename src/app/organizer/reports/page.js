'use client';

import { useState, useEffect, useMemo } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { BarChart3, Users, CheckCircle2, UserCheck, UserX, Percent } from 'lucide-react';

export default function OrganizerReportsPage() {
  const { user, role } = useAuth();
  const { showToast } = useToast();

  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const [eventsRes, regsRes, attRes] = await Promise.all([
          api.get('/events'),
          api.get('/registrations'),
          api.get('/attendances'),
        ]);

        const allEvents = Array.isArray(eventsRes.data)
          ? eventsRes.data
          : eventsRes.data.data || [];
        const allRegs = Array.isArray(regsRes.data)
          ? regsRes.data
          : regsRes.data.data || [];
        const allAtts = Array.isArray(attRes.data)
          ? attRes.data
          : attRes.data.data || [];

        const scopedEvents =
          role === 'organizer' && user?.user_id
            ? allEvents.filter((ev) => Number(ev.organizer_id) === Number(user.user_id))
            : allEvents;

        setEvents(scopedEvents);
        setRegistrations(allRegs);
        setAttendances(allAtts);

        if (scopedEvents.length > 0) {
          setSelectedEventId(String(scopedEvents[0].event_id));
        }
      } catch (err) {
        showToast('Gagal memuat data laporan dari server.', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchReportData();
  }, [user, role, showToast]);

  const report = useMemo(() => {
    if (!selectedEventId) {
      return {
        total_registrations: 0,
        approved: 0,
        attended: 0,
        absent: 0,
        attendance_rate: 0,
      };
    }

    const eventIdNum = Number(selectedEventId);
    const eventRegs = registrations.filter((r) => Number(r.event_id) === eventIdNum);
    const approved = eventRegs.filter((r) => ['approved', 'paid'].includes((r.status || '').toLowerCase())).length;

    const eventAtts = attendances.filter(
      (a) => Number(a.ticket?.registration?.event_id) === eventIdNum
    );
    const attended = eventAtts.length;
    const absent = Math.max(0, approved - attended);
    const attendance_rate =
      approved > 0 ? Number(((attended / approved) * 100).toFixed(1)) : 0;

    return {
      total_registrations: eventRegs.length,
      approved,
      attended,
      absent,
      attendance_rate,
    };
  }, [selectedEventId, registrations, attendances]);

  const statCards = [
    {
      label: 'Total Pendaftar',
      value: report.total_registrations,
      icon: Users,
      color: 'text-blue-400 bg-blue-500/15 border-blue-500/30',
    },
    {
      label: 'Disetujui (Approved)',
      value: report.approved,
      icon: CheckCircle2,
      color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    },
    {
      label: 'Peserta Hadir',
      value: report.attended,
      icon: UserCheck,
      color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
    },
    {
      label: 'Belum / Tidak Hadir',
      value: report.absent,
      icon: UserX,
      color: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Laporan & Statistik Acara</h1>
              <p className="text-slate-400 text-sm">
                Evaluasi jumlah pendaftar dan tingkat kehadiran peserta secara real-time.
              </p>
            </div>
          </div>

          {events.length > 0 && (
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
            >
              {events.map((ev) => (
                <option key={ev.event_id} value={ev.event_id}>
                  {ev.title}
                </option>
              ))}
            </select>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 animate-pulse">Menghitung laporan...</div>
        ) : events.length === 0 ? (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
            Belum ada acara yang dapat ditampilkan laporannya.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex items-center gap-4"
                  >
                    <div className={`p-3 rounded-xl border ${card.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">{card.label}</div>
                      <div className="text-2xl font-bold text-white mt-0.5">{card.value}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Percent className="w-5 h-5 text-blue-400" />
                  <span>Tingkat Kehadiran Peserta</span>
                </div>
                <span className="text-2xl font-extrabold text-blue-400">
                  {report.attendance_rate}%
                </span>
              </div>

              <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, report.attendance_rate)}%` }}
                />
              </div>

              <p className="text-xs text-slate-400">
                {report.attended} peserta hadir dari {report.approved} peserta yang disetujui.
              </p>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}