'use client';

import { useState } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { QrCode, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CheckInPage() {
  const { showToast } = useToast();
  const [ticketCode, setTicketCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!ticketCode.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await api.post('/attendances', {
        ticket_code: ticketCode.trim(),
      });

      const attendance = res.data.data || res.data;
      const msg = res.data.message || `Tiket ${ticketCode} valid! Kehadiran peserta berhasil dicatat.`;

      setResult({
        success: true,
        message: msg,
        participantName: attendance?.ticket?.registration?.user?.name,
        eventTitle: attendance?.ticket?.registration?.event?.title,
        checkedInAt: attendance?.checked_in_at,
      });

      showToast(msg, 'success');
      setTicketCode('');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Tiket tidak ditemukan, belum disetujui, atau sudah pernah digunakan check-in.';

      setResult({
        success: false,
        message: msg,
      });

      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <div className="max-w-lg mx-auto mt-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Check-in Kehadiran Peserta</h1>
              <p className="text-slate-400 text-xs">
                Masukkan atau tempel kode unik tiket digital peserta.
              </p>
            </div>
          </div>

          <form onSubmit={handleCheckIn} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Kode Tiket (Ticket Code)
              </label>
              <input
                type="text"
                required
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
                placeholder="Contoh: EVT-1-0001-ABCD"
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono tracking-wider focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
            >
              {loading ? 'Memvalidasi Tiket...' : 'Validasi & Check-in'}
            </button>
          </form>

          {result && (
            <div
              className={`mt-6 p-4 rounded-xl border flex items-start gap-3 text-sm ${
                result.success
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-300'
              }`}
            >
              {result.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-semibold">
                  {result.success ? 'Check-in Berhasil' : 'Check-in Ditolak'}
                </div>
                <p className="text-xs opacity-90">{result.message}</p>
                {result.success && (
                  <div className="pt-2 mt-2 border-t border-emerald-500/20 text-xs space-y-0.5 text-emerald-200">
                    {result.participantName && (
                      <div>
                        Peserta: <strong>{result.participantName}</strong>
                      </div>
                    )}
                    {result.eventTitle && (
                      <div>
                        Acara: <strong>{result.eventTitle}</strong>
                      </div>
                    )}
                    {result.checkedInAt && <div>Waktu: {result.checkedInAt}</div>}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}