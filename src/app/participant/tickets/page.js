'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { Ticket, Calendar, Copy, CheckCircle2, Clock, CreditCard } from 'lucide-react';

export default function ParticipantTicketsPage() {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [ticketRes, regRes] = await Promise.all([
        api.get('/tickets'),
        api.get('/registrations'),
      ]);

      const ticketList = Array.isArray(ticketRes.data) ? ticketRes.data : ticketRes.data.data || [];
      const regList = Array.isArray(regRes.data) ? regRes.data : regRes.data.data || [];

      setTickets(ticketList);
      setPendingPayments(
        regList.filter((r) => (r.status || '').toLowerCase() === 'pending_payment')
      );
    } catch {
      showToast('Gagal memuat daftar tiket Anda.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    showToast('Kode tiket berhasil disalin!', 'info');
  };

  return (
    <ProtectedRoute allowedRoles={['participant']}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Tiket Digital Saya</h1>
          <p className="text-slate-400 text-sm mt-1">
            Tunjukkan QR Code di bawah ini kepada petugas Checker di pintu masuk acara.
          </p>
        </div>

        {pendingPayments.length > 0 && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-amber-200">
              <CreditCard className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                Anda memiliki <strong>{pendingPayments.length} pendaftaran</strong> yang menunggu penyelesaian pembayaran Midtrans.
              </span>
            </div>
            <Link
              href="/participant/registrations"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl text-center shrink-0"
            >
              Selesaikan Pembayaran
            </Link>
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-slate-400 animate-pulse">Memuat tiket Anda...</div>
        ) : tickets.length === 0 ? (
          <div className="p-10 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-3">
            <Ticket className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-slate-300 font-semibold">Belum ada tiket QR aktif</p>
            <p className="text-xs text-slate-500">
              Tiket otomatis terbit begitu pendaftaran gratis selesai atau pembayaran Midtrans terkonfirmasi lunas.
            </p>
            <Link
              href="/participant/registrations"
              className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl"
            >
              Cek Status Pendaftaran
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tickets.map((ticket) => {
              const reg = ticket.registration;
              const ev = reg?.event;
              const isCheckedIn = Boolean(ticket.attendance);

              return (
                <div
                  key={ticket.ticket_id}
                  className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between"
                >
                  <div className="p-6 bg-gradient-to-br from-blue-950/70 via-slate-900 to-slate-950 border-b border-dashed border-slate-700 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-500/15 text-blue-300 border border-blue-500/30">
                        {ev?.category?.category_name || 'E-Ticket'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg ${
                          isCheckedIn
                            ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {isCheckedIn ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Checked In</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5" />
                            <span>Tiket Aktif</span>
                          </>
                        )}
                      </span>
                    </div>

                    <h2 className="text-xl font-extrabold text-white">
                      {ev?.title || `Acara #${reg?.event_id}`}
                    </h2>

                    <div className="text-xs text-slate-400 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      <span>{ev?.event_datetime || '-'}</span>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col items-center text-center space-y-4">
                    <div className="p-4 bg-white rounded-2xl shadow-inner">
                      <QRCodeSVG value={ticket.ticket_code} size={168} level="M" />
                    </div>

                    <div className="w-full space-y-1.5">
                      <div className="text-[11px] uppercase tracking-wider text-slate-500">
                        Kode Tiket
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <code className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs font-bold">
                          {ticket.ticket_code}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(ticket.ticket_code)}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                          title="Salin kode tiket"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="w-full pt-3 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                      <span>Peserta: <strong className="text-white">{reg?.user?.name || '-'}</strong></span>
                      <span>{reg?.transaction?.presale_name || 'Reguler'}</span>
                    </div>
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