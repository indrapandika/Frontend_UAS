'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { loadMidtransSnap } from '@/utils/midtrans';
import { CreditCard, RefreshCw, Ticket, XCircle, Calendar } from 'lucide-react';

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  if (num <= 0) return 'Gratis';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

const statusBadgeMap = {
  paid: { label: 'Lunas / Tiket Aktif', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  approved: { label: 'Disetujui / Tiket Aktif', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  pending_payment: { label: 'Menunggu Pembayaran', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  pending: { label: 'Pending', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  expired: { label: 'Kedaluwarsa', cls: 'bg-slate-800 text-slate-400 border-slate-700' },
  cancelled: { label: 'Dibatalkan', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
  refunded: { label: 'Dibatalkan & Refund', cls: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
};

export default function ParticipantRegistrationsPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchRegistrations = useCallback(async () => {
    try {
      const res = await api.get('/registrations');
      setRegistrations(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch {
      showToast('Gagal memuat riwayat pendaftaran Anda.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const handlePayNow = async (reg) => {
    const snapToken = reg.transaction?.snap_token;
    const orderId = reg.transaction?.order_id;
    if (!snapToken || !orderId) {
      showToast('Token pembayaran tidak ditemukan.', 'error');
      return;
    }

    setBusyId(reg.registration_id);
    try {
      const snap = await loadMidtransSnap();
      snap.pay(snapToken, {
        onSuccess: async (result) => {
          try {
            await api.post(`/payments/${orderId}/sync`, {
              snap_result: result,
            });
            showToast('Pembayaran lunas! Tiket QR Code Anda telah terbit.', 'success');
            router.push('/participant/tickets');
          } catch (syncErr) {
            const msg =
              syncErr.response?.data?.message ||
              'Pembayaran diproses. Klik Cek Status untuk memperbarui tiket.';
            showToast(msg, 'info');
            fetchRegistrations();
          }
        },
        onPending: async () => {
          await api.post(`/payments/${orderId}/sync`).catch(() => {});
          showToast('Instruksi pembayaran dibuat. Selesaikan sebelum batas waktu.', 'info');
          fetchRegistrations();
        },
        onError: () => showToast('Pembayaran gagal.', 'error'),
        onClose: () => fetchRegistrations(),
      });
    } catch (err) {
      showToast(err.message || 'Gagal membuka jendela Midtrans.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleSyncPayment = async (reg) => {
    const orderId = reg.transaction?.order_id;
    if (!orderId) return;

    setBusyId(reg.registration_id);
    try {
      const res = await api.post(`/payments/${orderId}/sync`);
      showToast(res.data.message || 'Status pembayaran diperbarui.', 'info');
      fetchRegistrations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyinkronkan status pembayaran.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (reg, isRefund = false) => {
  const confirmText = isRefund
    ? `Batalkan pendaftaran "${reg.event?.title}" dan ajukan refund? Tiket QR Anda akan langsung dinonaktifkan.`
    : `Batalkan pendaftaran untuk acara "${reg.event?.title}"?`;

  if (!confirm(confirmText)) return;

  setBusyId(reg.registration_id);
  try {
    const res = await api.patch(`/registrations/${reg.registration_id}`, {
      status: isRefund ? 'refunded' : 'cancelled',
    });
    showToast(res.data?.message || 'Pendaftaran berhasil dibatalkan.', 'success');
    fetchRegistrations();
  } catch (err) {
    showToast(err.response?.data?.message || 'Gagal membatalkan pendaftaran.', 'error');
  } finally {
    setBusyId(null);
  }
};

  const canRefundRegistration = (reg) => {
  const statusKey = (reg.status || '').toLowerCase();
  if (!['paid', 'approved'].includes(statusKey)) return false;

  // agar memeriksa seluruh tiket dalam pesanan tersebut
 const hasCheckedIn =
  Array.isArray(reg.tickets) && reg.tickets.length > 0
    ? reg.tickets.some((t) => Boolean(t.attendance))
    : Boolean(reg.ticket?.attendance);

  if (hasCheckedIn) return false;

  // Tidak bisa refund jika acara sudah dimulai
  if (reg.event?.event_datetime) {
    const eventTime = new Date(reg.event.event_datetime.replace(' ', 'T'));
    if (!Number.isNaN(eventTime.getTime()) && Date.now() >= eventTime.getTime()) {
      return false;
    }
  }

  // Cek batas 24 jam dari waktu pembayaran lunas
  const paidAtStr = reg.transaction?.paid_at || reg.created_at;
  if (!paidAtStr) return false;
  const paidTime = new Date(paidAtStr.replace(' ', 'T'));
  if (Number.isNaN(paidTime.getTime())) return false;

  const diffHours = (Date.now() - paidTime.getTime()) / (1000 * 60 * 60);
  return diffHours <= 24;
};

  return (
    <ProtectedRoute allowedRoles={['participant']}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Pendaftaran & Pembayaran Saya
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Selesaikan pembayaran Midtrans untuk menerbitkan Tiket QR Code secara otomatis.
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 animate-pulse">Memuat pendaftaran...</div>
        ) : registrations.length === 0 ? (
          <div className="p-10 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-3">
            <p className="text-slate-300 font-semibold">Anda belum mendaftar acara apa pun.</p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl"
            >
              Jelajahi Katalog Acara
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => {
              const statusKey = (reg.status || '').toLowerCase();
              const badge = statusBadgeMap[statusKey] || {
                label: reg.status,
                cls: 'bg-slate-800 text-slate-300 border-slate-700',
              };
              const isPaid = ['paid', 'approved'].includes(statusKey);
              const isPendingPay = statusKey === 'pending_payment';
              const tx = reg.transaction;

              return (
                <div
                  key={reg.registration_id}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-md border ${badge.cls}`}>
                        {badge.label}
                      </span>
                      {tx?.presale_name && (
                        <span className="px-2.5 py-0.5 text-xs font-semibold rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          {reg.quantity || 1} Tiket
                        </span>
                      )}
                      {tx?.order_id && (
                        <span className="text-xs font-mono text-slate-500">{tx.order_id}</span>
                      )}
                    </div>

                    <h2 className="text-lg font-bold text-white">
                      {reg.event?.title || `Acara #${reg.event_id}`}
                    </h2>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-blue-400" />
                        {reg.event?.event_datetime || '-'}
                      </span>
                      <span className="font-bold text-emerald-400">
                        {formatRupiah(tx?.amount ?? reg.event?.price ?? 0)}
                      </span>
                      {tx?.payment_type && (
                        <span className="uppercase text-slate-500">Metode: {tx.payment_type}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isPaid && (
                      <>
                        <Link
                          href="/participant/tickets"
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl"
                        >
                          <Ticket className="w-4 h-4" />
                          <span>Lihat Tiket QR</span>
                        </Link>

                        {canRefundRegistration(reg) && (
                          <button
                            type="button"
                            disabled={busyId === reg.registration_id}
                            onClick={() => handleCancel(reg, Number(tx?.amount || 0) > 0)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold rounded-xl cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{Number(tx?.amount || 0) > 0 ? 'Batal & Refund (24j)' : 'Batalkan'}</span>
                          </button>
                        )}
                      </>
                    )}

                    {isPendingPay && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === reg.registration_id}
                          onClick={() => handlePayNow(reg)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Bayar Sekarang</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === reg.registration_id}
                          onClick={() => handleSyncPayment(reg)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Cek Status</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === reg.registration_id}
                          onClick={() => handleCancel(reg)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Batalkan</span>
                        </button>
                      </>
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