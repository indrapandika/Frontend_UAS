'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { BarChart3, Users, CheckCircle2, UserCheck, UserX, Percent } from 'lucide-react';

const DUMMY_EVENTS = [
  { id: 1, title: 'Technology Innovation Seminar 2026' },
  { id: 2, title: 'Workshop Fullstack Laravel & React' },
];

const DUMMY_REPORT = {
  total_registrations: 100,
  approved: 90,
  rejected: 10,
  attended: 80,
  absent: 10,
  attendance_rate: 88.9,
};

export default function OrganizerReportsPage() {
  const [events, setEvents] = useState(DUMMY_EVENTS);
  const [selectedEventId, setSelectedEventId] = useState('1');
  const [report, setReport] = useState(DUMMY_REPORT);
  const [loading, setLoading] = useState(false);
  const [isUsingDummy, setIsUsingDummy] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get('/events');
        const data = res.data.data || res.data;
        if (Array.isArray(data) && data.length > 0) {
          setEvents(data);
          setSelectedEventId(String(data[0].id));
        }
      } catch (err) {
        setIsUsingDummy(true);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    const fetchReport = async () => {
      if (!selectedEventId) return;
      setLoading(true);
      try {
        const res = await api.get(`/events/${selectedEventId}/report`);
        setReport(res.data.data || res.data);
        setIsUsingDummy(false);
      } catch (err) {
        setReport(DUMMY_REPORT);
        setIsUsingDummy(true);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [selectedEventId]);

  const statCards = [
    {
      label: 'Total Pendaftar',
      value: report.total_registrations ?? 0,
      icon: Users,
      color: 'text-blue-400 bg-blue-500/15 border-blue-500/30',
    },
    {
      label: 'Disetujui (Approved)',
      value: report.approved ?? 0,
      icon: CheckCircle2,
      color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    },
    {
      label: 'Peserta Hadir',
      value: report.attended ?? 0,
      icon: UserCheck,
      color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
    },
    {
      label: 'Tidak Hadir',
      value: report.absent ?? 0,
      icon: UserX,
      color: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    },
  ];

  const rate = report.attendance_rate ?? 0;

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
                Evaluasi jumlah pendaftar dan tingkat kehadiran peserta[cite: 1].
              </p>
            </div>
          </div>

          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
        </div>

        {isUsingDummy && (
          <div className="mb-6 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            Mode Pratinjau: Menampilkan statistik ilustrasi karena endpoint laporan belum terhubung.
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-slate-400 animate-pulse">Menghitung laporan...</div>
        ) : (
          <div className="space-y-6">
            {/* 4 Kartu Ringkasan Angka */}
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

            {/* Kartu Persentase Tingkat Kehadiran */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Percent className="w-5 h-5 text-blue-400" />
                  <span>Tingkat Kehadiran Peserta</span>
                </div>
                <span className="text-2xl font-extrabold text-blue-400">{rate}%</span>
              </div>

              <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, rate)}%` }}
                />
              </div>

              <p className="text-xs text-slate-400">
                {report.attended ?? 0} peserta hadir dari {report.approved ?? 0} peserta yang disetujui[cite: 1].
              </p>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}