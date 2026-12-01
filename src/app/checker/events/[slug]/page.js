'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  XCircle,
  Users,
  Ticket,
  Clock,
  RefreshCw,
  QrCode,
} from 'lucide-react';

export default function CheckerScanPage() {
  const { slug } = useParams();
  const { showToast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState(null); // { status: 'success' | 'error', message }

  const scannerRef = useRef(null);
  const lastScannedCodeRef = useRef('');
  const processingLockRef = useRef(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get(`/checker/events/${slug}/stats`);
      setData(res.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memuat data kehadiran acara.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [slug, showToast]);

  useEffect(() => {
    if (slug) fetchStats();
  }, [slug, fetchStats]);

  // Matikan kamera otomatis saat keluar dari halaman
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, []);

  const submitCheckIn = useCallback(
    async (rawCode) => {
      const code = (rawCode || '').trim();
      if (!code || !data?.event?.event_id || processingLockRef.current) return;

      processingLockRef.current = true;
      setIsProcessing(true);

      try {
        const res = await api.post('/attendances', {
          ticket_code: code,
          event_id: data.event.event_id,
        });

        const msg = res.data.message || 'Check-in berhasil!';
        setLastResult({ status: 'success', message: msg, code });
        showToast(msg, 'success');
        setManualCode('');
        await fetchStats();
      } catch (err) {
        const msg = err.response?.data?.message || 'Gagal memvalidasi tiket.';
        setLastResult({ status: 'error', message: msg, code });
        showToast(msg, 'error');
      } finally {
        setIsProcessing(false);
        setTimeout(() => {
          processingLockRef.current = false;
          lastScannedCodeRef.current = '';
        }, 2500);
      }
    },
    [data?.event?.event_id, fetchStats, showToast]
  );

  const startCameraScanner = async () => {
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      setIsScanning(true);

      // Tunggu elemen DOM #qr-reader ter-render
      setTimeout(async () => {
        try {
          const qrInstance = new Html5Qrcode('qr-reader');
          scannerRef.current = qrInstance;

          await qrInstance.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 240, height: 240 } },
            (decodedText) => {
              if (decodedText && decodedText !== lastScannedCodeRef.current) {
                lastScannedCodeRef.current = decodedText;
                submitCheckIn(decodedText);
              }
            },
            () => {}
          );
        } catch (err) {
          setIsScanning(false);
          showToast(
            'Kamera tidak dapat diakses. Pastikan izin kamera aktif atau gunakan input manual.',
            'error'
          );
        }
      }, 150);
    } catch (err) {
      setIsScanning(false);
      showToast('Gagal memuat modul scanner kamera.', 'error');
    }
  };

  const stopCameraScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        // abaikan jika sudah berhenti
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    submitCheckIn(manualCode);
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['checker']}>
        <div className="py-16 text-center text-slate-400 animate-pulse">
          Memuat ruang kerja checker...
        </div>
      </ProtectedRoute>
    );
  }

  if (!data?.event) {
    return (
      <ProtectedRoute allowedRoles={['checker']}>
        <div className="max-w-xl mx-auto py-12 text-center space-y-4">
          <p className="text-red-400">Acara tidak ditemukan atau Anda tidak memiliki akses checker.</p>
          <Link href="/checker/events" className="text-sm text-blue-400 hover:underline">
            Kembali ke Daftar Tugas
          </Link>
        </div>
      </ProtectedRoute>
    );
  }

  const { event, stats, recent_checkins: recentCheckins } = data;

  return (
    <ProtectedRoute allowedRoles={['checker']}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/checker/events"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Tugas</span>
          </Link>

          <button
            type="button"
            onClick={fetchStats}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Counter</span>
          </button>
        </div>

        {/* Header Info Event (Read-Only) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              Mode Checker (Read-Only)
            </span>
            <span className="text-xs text-slate-400">{event.event_datetime}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">{event.title}</h1>
        </div>

        {/* Live Counter Statistik Kehadiran */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
            <div className="flex items-center gap-2 text-xs text-emerald-300 mb-1">
              <Users className="w-4 h-4" />
              <span>Sudah Masuk (Checked In)</span>
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.checked_in_count}</div>
            <p className="text-xs text-emerald-300/80 mt-1">
              {stats.attendance_rate}% dari total tiket terbit
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Ticket className="w-4 h-4 text-blue-400" />
              <span>Total Tiket Terbit</span>
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.total_tickets}</div>
            <p className="text-xs text-slate-500 mt-1">Kuota acara: {event.quota} kursi</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Belum Masuk</span>
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.not_checked_in_count}</div>
            <p className="text-xs text-slate-500 mt-1">Menunggu pemindaian pintu masuk</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri: Scanner QR + Input Manual */}
          <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <QrCode className="w-4 h-4 text-blue-400" />
                <span>Scan Tiket Peserta</span>
              </h2>
              {isScanning ? (
                <button
                  type="button"
                  onClick={stopCameraScanner}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  <CameraOff className="w-3.5 h-3.5" />
                  <span>Matikan Kamera</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startCameraScanner}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Aktifkan Kamera</span>
                </button>
              )}
            </div>

            {isScanning ? (
              <div className="rounded-xl overflow-hidden border border-slate-700 bg-black">
                <div id="qr-reader" className="w-full" />
              </div>
            ) : (
              <div className="h-44 rounded-xl border-2 border-dashed border-slate-800 bg-slate-950/60 flex flex-col items-center justify-center text-center p-4">
                <Camera className="w-8 h-8 text-slate-600 mb-2" />
                <p className="text-xs text-slate-400">
                  Klik &quot;Aktifkan Kamera&quot; untuk memindai QR Code dari HP peserta, atau ketik kode tiket secara manual di bawah.
                </p>
              </div>
            )}

            {/* Input Manual Cadangan */}
            <form onSubmit={handleManualSubmit} className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-400">
                Input Manual Kode Tiket
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Contoh: EVT-1-5-AB12CD"
                  className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-mono focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={isProcessing || !manualCode.trim()}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  {isProcessing ? '...' : 'Validasi'}
                </button>
              </div>
            </form>

            {/* Hasil Scan Terakhir */}
            {lastResult && (
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  lastResult.status === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-red-500/10 border-red-500/30 text-red-300'
                }`}
              >
                {lastResult.status === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                )}
                <div className="text-xs space-y-0.5">
                  <div className="font-mono font-bold">{lastResult.code}</div>
                  <div>{lastResult.message}</div>
                </div>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Daftar Peserta yang Sudah Masuk */}
          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-white">
              Riwayat Peserta Masuk ({recentCheckins.length})
            </h2>

            {recentCheckins.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500 border border-dashed border-slate-800 rounded-xl">
                Belum ada peserta yang check-in untuk acara ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2.5 font-semibold">Peserta</th>
                      <th className="pb-2.5 font-semibold">Kode Tiket</th>
                      <th className="pb-2.5 font-semibold">Waktu Masuk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {recentCheckins.map((item) => (
                      <tr key={item.attendance_id} className="text-slate-300">
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-white">{item.participant_name}</div>
                          <div className="text-[11px] text-slate-500">{item.participant_email}</div>
                        </td>
                        <td className="py-3 pr-3 font-mono text-cyan-300">{item.ticket_code}</td>
                        <td className="py-3 text-slate-400">{item.checked_in_at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}