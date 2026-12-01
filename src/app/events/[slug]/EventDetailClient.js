'use client';

import { useRouter } from 'next/navigation';
import { loadMidtransSnap } from '@/utils/midtrans';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  ArrowLeft,
  Calendar,
  User,
  Users,
  Tag,
  Info,
  CheckCircle,
  Banknote,
  FileText,
  Clock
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

export default function EventDetailClient({ eventSlug, initialEvent = null }) {
  const { user, role } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(initialEvent);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [myRegistration, setMyRegistration] = useState(null);
  const [loading, setLoading] = useState(!initialEvent);
  const [isRegistering, setIsRegistering] = useState(false);
  const [ticketQty, setTicketQty] = useState(1);

  const soldTickets = Number(event?.tickets_sold ?? event?.registrations_count ?? 0);
  const totalQuota = Number(event?.quota ?? 0);
  const remainingQuota = Math.max(0, totalQuota - soldTickets);
  const maxQty = Math.min(10, Math.max(1, remainingQuota));

  const unitPrice = Number(event?.effective_price ?? event?.price ?? 0);
  const totalPrice = unitPrice * ticketQty;
  const canPurchase = event?.can_purchase !== false;
  const isSaleUpcoming = event?.sale_status === 'upcoming';
  const [error, setError] = useState('');

    const router = useRouter(); // <-- Define router here


  const fetchEventData = useCallback(async () => {
    try {
      const eventRes = await api.get(`/events/${eventSlug}`);
      const evData = eventRes.data.data || eventRes.data;
      setEvent(evData);

      if (user?.user_id && role === 'participant' && evData?.event_id) {
        const regRes = await api.get('/registrations');
        const regList = Array.isArray(regRes.data) ? regRes.data : regRes.data.data || [];
        const activeReg = regList.find(
          (r) =>
            Number(r.event_id) === Number(evData.event_id) &&
            Number(r.user_id) === Number(user.user_id) &&
            ['pending', 'pending_payment', 'approved', 'paid'].includes(r.status?.toLowerCase())
        );
        setMyRegistration(activeReg || null);
      }
    } catch (err) {
      if (!initialEvent) {
        setError('Acara tidak ditemukan atau gagal dimuat dari server.');
      }
    } finally {
      setLoading(false);
    }
  }, [eventSlug, user, role, initialEvent]);

  useEffect(() => {
    if (eventSlug) fetchEventData();
  }, [eventSlug, fetchEventData]);


  const handleRegister = async () => {
    if (!user?.user_id || !event?.event_id) return;
    setIsRegistering(true);

    try {
      const res = await api.post('/registrations', {
        event_id: Number(event.event_id),
        quantity: ticketQty,
      });

      const { is_free, snap_token, order_id, registration } = res.data;
      setMyRegistration(registration || null);

      // 1. Jika acara gratis: langsung lunas & tiket QR terbit
      if (is_free) {
        showToast('Pendaftaran berhasil! Tiket QR Code Anda sudah terbit.', 'success');
        await fetchEventData();
        router.push('/participant/tickets');
        return;
      }

      // 2. Jika acara berbayar: buka popup Midtrans Snap
      if (snap_token) {
        const snap = await loadMidtransSnap();

        snap.pay(snap_token, {
          onSuccess: async (result) => {
            try {
              await api.post(`/payments/${order_id}/sync`, {
                snap_result: result,
              });
              showToast('Pembayaran berhasil! Tiket QR Code Anda telah terbit.', 'success');
              router.push('/participant/tickets');
            } catch (syncErr) {
              const msg =
                syncErr.response?.data?.message ||
                'Pembayaran diproses. Klik Cek Status di halaman Pendaftaran Saya.';
              showToast(msg, 'info');
              router.push('/participant/registrations');
            }
          },
          onPending: async () => {
            try {
              await api.post(`/payments/${order_id}/sync`);
            } catch {}
            showToast(
              'Menunggu pembayaran selesai. Anda bisa melanjutkannya di menu Pendaftaran Saya.',
              'info'
            );
            router.push('/participant/registrations');
          },
          onError: () => {
            showToast('Pembayaran gagal diproses oleh Midtrans.', 'error');
          },
          onClose: () => {
            showToast(
              'Jendela pembayaran ditutup. Anda dapat membayar ulang dari menu Pendaftaran Saya.',
              'info'
            );
            fetchEventData();
          },
        });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memproses pendaftaran acara.';
      showToast(msg, 'error');
    } finally {
      setIsRegistering(false);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-slate-400 animate-pulse">Memuat detail acara...</div>;
  }

  if (error || !event) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-4">
        <p className="text-red-400">{error || 'Acara tidak ditemukan.'}</p>
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-blue-400 hover:underline">
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const gallery =
    Array.isArray(event.images_url) && event.images_url.length > 0
      ? event.images_url
      : event.poster_url
      ? [event.poster_url]
      : [];

  const activeImage = gallery[activeImageIdx] || gallery[0] || null;
  const registered = soldTickets || 0;
  const quota = Number(event.quota) || 0;
  const sisaKuota = Math.max(0, quota - registered);
  const isFull = quota > 0 && sisaKuota <= 0;
  const fillPercent = quota > 0 ? Math.min(100, Math.round((registered / quota) * 100)) : 0;
  const displayPrice = event.effective_price ?? event.price ?? 0;

  return (
    <article className="max-w-5xl mx-auto">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Katalog Acara</span>
      </Link>

      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12">
        {/* Kolom Kiri (5/12): Galeri Multi-Image Poster A4 */}
        <div className="md:col-span-5 bg-slate-950 border-b md:border-b-0 md:border-r border-slate-800 p-6 flex flex-col items-center justify-start gap-4">
          <div className="w-full max-w-[340px] aspect-[210/297] rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center">
            {activeImage ? (
              <img
                src={activeImage}
                alt={`Poster ${event.title}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs text-slate-600 uppercase tracking-wider">
                Belum Ada Poster A4
              </span>
            )}
          </div>

          {/* Thumbnail Switcher jika gambar lebih dari 1 */}
          {gallery.length > 1 && (
            <div className="w-full max-w-[340px] grid grid-cols-4 gap-2">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[210/297] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImageIdx === idx
                      ? 'border-blue-500 ring-2 ring-blue-500/30'
                      : 'border-slate-800 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${event.title} - foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Kolom Kanan (7/12): Judul, Harga, Deskripsi & Aksi */}
        <div className="md:col-span-7 flex flex-col justify-between">
          <header className="p-6 sm:p-8 bg-gradient-to-br from-blue-950/70 via-slate-900 to-slate-950 border-b border-slate-800">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30">
                <Tag className="w-3.5 h-3.5" />
                {event.category?.category_name || `Kategori #${event.category_id}`}
              </span>
              <span className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-300 capitalize">
                Status: {event.status || 'draft'}
              </span>
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-lg ${
                  isFull
                    ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                    : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {isFull ? 'Kuota Penuh' : `Tersedia ${remainingQuota} Kursi`}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {event.title}
            </h1>

            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800">
              <Banknote className="w-4 h-4 text-emerald-400" />
              <span className="text-lg font-extrabold text-emerald-400">
                {formatRupiah(displayPrice)}
              </span>
              {event.active_presale && (
                <span className="ml-1 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  {event.active_presale.name}
                </span>
              )}
            </div>
          </header>

          <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Deskripsi Acara */}
              {event.description && (
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    <FileText className="w-3.5 h-3.5 text-blue-400" />
                    <span>Deskripsi Acara</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {event.description}
                  </p>
                </div>
              )}

              {/* Jadwal & Harga Presale Khusus Kategori Musik */}
              {Array.isArray(event.presales) && event.presales.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Jadwal Harga Presale</span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {event.active_presale
                        ? `Aktif: ${event.active_presale.name}`
                        : isSaleUpcoming
                        ? 'Belum Dibuka'
                        : !canPurchase
                        ? 'Penjualan Ditutup'
                        : 'Harga Reguler / OTS'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {event.presales.map((tier) => {
                      const isActive = tier.status === 'active';
                      const isEnded = tier.status === 'ended';

                      return (
                        <div
                          key={tier.presale_id}
                          className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                            isActive
                              ? 'bg-amber-500/10 border-amber-500/40'
                              : isEnded
                              ? 'bg-slate-900/50 border-slate-800/70 opacity-60'
                              : 'bg-slate-900/70 border-slate-800'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-bold ${isEnded ? 'line-through text-slate-400' : 'text-white'}`}>
                                {tier.name}
                              </span>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                                  isActive
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    : isEnded
                                    ? 'bg-slate-800 text-slate-400'
                                    : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                }`}
                              >
                                {isActive ? 'Sedang Aktif' : isEnded ? 'Berakhir' : 'Akan Datang'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {tier.starts_at} s/d {tier.ends_at}
                            </p>
                          </div>

                          <div className={`text-sm font-extrabold ${isActive ? 'text-amber-300' : 'text-slate-300'}`}>
                            {formatRupiah(tier.price)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2 p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    <span>Jadwal Pelaksanaan</span>
                  </div>
                  <time dateTime={event.event_datetime} className="text-sm font-semibold text-white">
                    {event.event_datetime}
                  </time>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <User className="w-4 h-4 text-blue-400" />
                    <span>Penyelenggara</span>
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {event.organizer?.name || `Organizer #${event.organizer_id}`}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <Users className="w-4 h-4 text-blue-400" />
                    <span>Kapasitas Kuota</span>
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {registered} / {quota} Peserta ({fillPercent}%)
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Keterisian Kuota</span>
                  <span>{fillPercent}%</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full transition-all"
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {!user ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4">
                  <p className="text-sm text-slate-400 flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-400 shrink-0" />
                    Silakan login sebagai Participant untuk mendaftar acara ini.
                  </p>
                  <Link
                    href="/login"
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl text-center shrink-0 transition-colors"
                  >
                    Login untuk Daftar
                  </Link>
                </div>
              ) : role === 'participant' ? (
                myRegistration ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                    <div className="flex items-center gap-2.5 text-sm text-emerald-300">
                      <CheckCircle className="w-5 h-5 shrink-0" />
                      <span>
                        Anda sudah terdaftar di acara ini (Status:{' '}
                        <strong className="uppercase">{myRegistration.status}</strong>).
                      </span>
                    </div>
                    <Link
                      href="/participant/registrations"
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg text-center shrink-0 transition-colors"
                    >
                      Lihat Pendaftaran
                    </Link>
                  </div>
                ) : !canPurchase ? (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm space-y-1 text-center">
                    <div className="font-bold">
                      {isSaleUpcoming ? 'Penjualan Tiket Belum Dibuka' : 'Pendaftaran Ditutup'}
                    </div>
                    <p className="text-xs text-amber-200/80">
                      {event.sale_message || 'Pembelian tiket saat ini belum tersedia.'}
                    </p>
                  </div>
                ) : remainingQuota <= 0 ? (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm font-semibold text-center">
                    Kuota Tiket Sudah Habis
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Pemilih Jumlah Tiket (Multi-Ticket Stepper) */}
                    <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-semibold text-slate-300">Jumlah Tiket</div>
                        <div className="text-[11px] text-slate-500">
                          Maks. {maxQty} tiket per transaksi &bull; Sisa kuota: {remainingQuota}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setTicketQty((q) => Math.max(1, q - 1))}
                          disabled={ticketQty <= 1 || isRegistering}
                          className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-bold text-base cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-extrabold text-white text-base">
                          {ticketQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setTicketQty((q) => Math.min(maxQty, q + 1))}
                          disabled={ticketQty >= maxQty || isRegistering}
                          className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-bold text-base cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Ringkasan Kalkulasi Harga */}
                    <div className="px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Total ({ticketQty} × {formatRupiah(unitPrice)})
                      </span>
                      <span className="text-base font-extrabold text-emerald-400">
                        {formatRupiah(totalPrice)}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isRegistering}
                      onClick={handleRegister}
                      className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
                    >
                      {isRegistering
                        ? 'Memproses...'
                        : totalPrice > 0
                        ? `Daftar & Bayar ${ticketQty} Tiket (${formatRupiah(totalPrice)})`
                        : `Daftar Gratis (${ticketQty} Tiket)`}
                    </button>
                  </div>
                )
              ) : (
                <p className="text-sm text-slate-400">
                  Anda masuk sebagai <strong className="text-white uppercase">{role}</strong>. Pendaftaran acara hanya tersedia untuk akun Participant.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}