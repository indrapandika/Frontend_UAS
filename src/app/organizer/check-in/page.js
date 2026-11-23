'use client';

import { useState } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { QrCode, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CheckInPage() {
  const [ticketCode, setTicketCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!ticketCode.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await api.post('/attendances/check-in', {
        ticket_code: ticketCode.trim(),
      });
      setResult({
        success: true,
        message: res.data.message || `Tiket ${ticketCode} valid! Kehadiran peserta berhasil dicatat.`,
        data: res.data.data,
      });
      setTicketCode('');
    } catch (err) {
      setResult({
        success: false,
        message:
          err.response?.data?.message ||
          'Tiket tidak ditemukan, belum disetujui, atau sudah pernah digunakan check-in.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <div className="max-w-lg mx-auto mt-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-lg bg-blue-500/15 text-blue-400">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Check-in Kehadiran Peserta</h1>
              <p className="text-slate-400 text-xs">
                Masukkan atau pindai kode unik tiket digital peserta.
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
                placeholder="Contoh: EVT-2026-0001"
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tracking-wider focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors cursor-pointer"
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
              <div>
                <div className="font-semibold mb-0.5">
                  {result.success ? 'Check-in Berhasil' : 'Check-in Ditolak'}
                </div>
                <p className="text-xs opacity-90">{result.message}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}