'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Edit,
  Users,
  Calendar,
} from 'lucide-react';

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  if (num <= 0) return 'Gratis';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

export default function OrganizerEventDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [eventRes, regRes] = await Promise.all([
        api.get(`/events/${id}`),
        api.get('/registrations'),
      ]);

      const evData = eventRes.data.data || eventRes.data;
      const allRegs = Array.isArray(regRes.data) ? regRes.data : regRes.data.data || [];

      setEvent(evData);
      setRegistrations(
        allRegs.filter((r) => Number(r.event_id) === Number(evData?.event_id || id))
      );
    } catch {
      showToast('Gagal memuat detail acara dan daftar peserta.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    if (id) fetchData();
  }, [id, fetchData]);

  const summary = useMemo(() => {
    let paidCount = 0;
    let pendingCount = 0;
    let totalRevenue = 0;

    registrations.forEach((reg) => {
      const st = (reg.status || '').toLowerCase();
      if (['paid', 'approved'].includes(st)) {
        paidCount += 1;
        totalRevenue += Number(reg.transaction?.amount ?? event?.price ?? 0);
      } else if (['pending_payment', 'pending'].includes(st)) {
        pendingCount += 1;
      }
    });

    return { paidCount, pendingCount, totalRevenue };
  }, [registrations, event?.price]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return registrations;
    if (statusFilter === 'paid') {
      return registrations.filter((r) =>
        ['paid', 'approved'].includes((r.status || '').toLowerCase())
      );
    }
    return registrations.filter((r) => (r.status || '').toLowerCase() === statusFilter);
  }, [registrations, statusFilter]);

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/organizer/events"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Acara</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/organizer/events/${id}/checkers`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-semibold rounded-xl transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Kelola Checker</span>
            </Link>
            <Link
              href={`/organizer/events/${id}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Acara</span>
            </Link>
            <button
              type="button"
              onClick={fetchData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Header Info Acara */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-md bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {event?.category?.category_name || 'Acara'}
            </span>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Verifikasi Otomatis Midtrans
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">
            {event?.title || `Detail Acara #${id}`}
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              {event?.event_datetime || '-'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-400" />
              Kuota: {event?.quota || 0} Peserta
            </span>
          </p>
        </div>

        {/* Ringkasan Statistik Acara Ini */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
            <div className="flex items-center gap-2 text-xs text-emerald-300 mb-1">
              <Banknote className="w-4 h-4" />
              <span>Total Pendapatan Lunas</span>
            </div>
            <div className="text-2xl font-extrabold text-white">
              {formatRupiah(summary.totalRevenue)}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Peserta Lunas (Tiket Terbit)</span>
            </div>
            <div className="text-2xl font-extrabold text-white">{summary.paidCount}</div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Menunggu Pembayaran</span>
            </div>
            <div className="text-2xl font-extrabold text-white">{summary.pendingCount}</div>
          </div>
        </div>

        {/* Filter Status */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: `Semua (${registrations.length})` },
              { key: 'paid', label: `Lunas (${summary.paidCount})` },
              { key: 'pending_payment', label: `Menunggu Bayar (${summary.pendingCount})` },
              { key: 'cancelled', label: 'Dibatalkan' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  statusFilter === tab.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Tiket QR diterbitkan otomatis setelah pembayaran lunas.
          </p>
        </div>

        {/* Tabel Daftar Peserta (Read-Only Monitoring) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="py-12 text-center text-slate-400 animate-pulse">
              Memuat data peserta...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Belum ada pendaftar pada kategori status ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="p-4 font-semibold">Peserta</th>
                    <th className="p-4 font-semibold">Tier / Metode</th>
                    <th className="p-4 font-semibold">Order ID & Nominal</th>
                    <th className="p-4 font-semibold">Status Pembayaran</th>
                    <th className="p-4 font-semibold">Kode Tiket</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filtered.map((reg) => {
                    const st = (reg.status || '').toLowerCase();
                    const isPaid = ['paid', 'approved'].includes(st);

                    return (
                      <tr key={reg.registration_id} className="text-slate-300">
                        <td className="p-4">
                          <div className="font-semibold text-white">{reg.user?.name || '-'}</div>
                          <div className="text-[11px] text-slate-500">{reg.user?.email || '-'}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-amber-300">
                            {reg.transaction?.presale_name || 'Reguler'} &bull; {reg.quantity || 1} Tiket
                          </div>
                          <div className="text-[11px] uppercase text-slate-500">
                            {reg.transaction?.payment_type || '-'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-emerald-400">
                            {formatRupiah(reg.transaction?.amount ?? 0)}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {reg.transaction?.order_id || '-'}
                          </div>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-md font-semibold uppercase text-[10px] ${
                              isPaid
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : st === 'pending_payment'
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {isPaid ? 'Lunas' : st.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-cyan-300">
                          {Array.isArray(reg.tickets) && reg.tickets.length > 0 ? (
                            <div className="space-y-1">
                              {reg.tickets.map((t) => (
                                <div key={t.ticket_id}>{t.ticket_code}</div>
                              ))}
                            </div>
                          ) : (
                            reg.ticket?.ticket_code || '-'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}