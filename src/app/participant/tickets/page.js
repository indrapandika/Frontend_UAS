'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, MapPin, CheckCircle2, Copy, Ticket } from 'lucide-react';

const DUMMY_TICKETS = [
  {
    id: 1,
    ticket_code: 'EVT-2026-0001',
    is_checked_in: false,
    registration: {
      event: {
        title: 'Technology Innovation Seminar 2026',
        date: '2026-12-20 09:00:00',
        location: 'Auditorium Undiksha, Singaraja',
      },
    },
  },
];

export default function MyTicketsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUsingDummy, setIsUsingDummy] = useState(false);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await api.get('/my-tickets');
        const data = res.data.data || res.data;
        setTickets(Array.isArray(data) ? data : DUMMY_TICKETS);
      } catch (error) {
        setTickets(DUMMY_TICKETS);
        setIsUsingDummy(true);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    showToast(`Kode tiket ${code} berhasil disalin!`, 'info');
  };

  return (
    <ProtectedRoute allowedRoles={['participant']}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Tiket Digital Saya</h1>
          <p className="text-slate-400 text-sm">
            Tunjukkan QR Code boarding pass di bawah ini kepada panitia saat check-in di lokasi acara.
          </p>
        </div>

        {isUsingDummy && (
          <div className="mb-6 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            Mode Pratinjau: Menampilkan contoh tiket digital karena API Laravel belum terhubung.
          </div>
        )}

        {loading ? (
          <div className="text-slate-400 py-12 text-center animate-pulse">Memuat tiket digital...</div>
        ) : tickets.length === 0 ? (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
            Belum ada tiket aktif. Tiket terbit otomatis setelah pendaftaran disetujui Organizer.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {tickets.map((ticket) => {
              const eventInfo = ticket.event || ticket.registration?.event || {};
              const code = ticket.ticket_code || ticket.qr_code || `TICKET-${ticket.id}`;

              return (
                <div
                  key={ticket.id}
                  className="relative bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between"
                >
                  {/* Bagian Atas Tiket */}
                  <div className="bg-gradient-to-r from-blue-600/25 via-blue-500/15 to-cyan-500/20 border-b border-slate-800/80 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-blue-400">
                      <Ticket className="w-4 h-4" />
                      <span className="text-xs font-bold tracking-widest uppercase">
                        Digital Boarding Pass
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${
                        ticket.is_checked_in
                          ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                          : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {ticket.is_checked_in ? 'Checked In' : 'Approved'}
                    </span>
                  </div>

                  {/* Konten Utama & QR Code */}
                  <div className="p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="space-y-3.5 flex-1 w-full">
                      <h2 className="text-xl font-bold text-white leading-snug">
                        {eventInfo.title || 'Acara Terdaftar'}
                      </h2>

                      <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                        <div className="text-[11px] uppercase tracking-wider text-slate-500">
                          Nama Peserta
                        </div>
                        <div className="text-sm font-semibold text-slate-100 mt-0.5">
                          {user?.name || 'Participant'}
                        </div>
                      </div>

                      <div className="space-y-2 text-xs text-slate-300">
                        <div className="flex items-center gap-2.5">
                          <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                          <span>{eventInfo.date || '-'}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                          <span>{eventInfo.location || '-'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bingkai QR Code */}
                    <div className="flex flex-col items-center bg-white p-3.5 rounded-2xl shadow-lg shrink-0">
                      <QRCodeSVG value={code} size={115} />
                      <span className="mt-2 text-[11px] font-mono font-extrabold text-slate-900 tracking-wider">
                        {code}
                      </span>
                    </div>
                  </div>

                  {/* Garis Sobekan Boarding Pass dengan Lekukan Kiri-Kanan */}
                  <div className="relative flex items-center justify-between px-6 py-3.5 bg-slate-950/90 border-t border-dashed border-slate-700/80">
                    <div className="w-5 h-5 rounded-full bg-slate-950 border-r border-slate-800 -ml-8.5" />
                    <div className="flex items-center justify-between w-full text-xs">
                      <span className="text-slate-400">
                        ID Tiket: <strong className="font-mono text-blue-400">{code}</strong>
                      </span>
                      <button
                        onClick={() => handleCopyCode(code)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Kode</span>
                      </button>
                    </div>
                    <div className="w-5 h-5 rounded-full bg-slate-950 border-l border-slate-800 -mr-8.5" />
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