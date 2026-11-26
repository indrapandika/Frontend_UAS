'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

export default function EventParticipantsPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [eventTitle, setEventTitle] = useState('');
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchParticipants = useCallback(async () => {
    try {
      const [eventRes, regRes] = await Promise.all([
        api.get(`/events/${id}`),
        api.get('/registrations'),
      ]);

      const eventData = eventRes.data.data || eventRes.data;
      setEventTitle(eventData?.title || `Acara #${id}`);

      const regList = Array.isArray(regRes.data) ? regRes.data : regRes.data.data || [];
      const eventRegs = regList.filter((item) => Number(item.event_id) === Number(id));
      setRegistrations(eventRegs);
    } catch (error) {
      showToast('Gagal memuat daftar pendaftar acara.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    if (id) fetchParticipants();
  }, [id, fetchParticipants]);

  const handleUpdateStatus = async (reg, newStatus) => {
    setUpdatingId(reg.registration_id);

    try {
      await api.put(`/registrations/${reg.registration_id}`, {
        event_id: Number(reg.event_id),
        user_id: Number(reg.user_id),
        status: newStatus,
      });

      showToast(
        newStatus === 'approved'
          ? `Pendaftaran ${reg.user?.name || 'peserta'} berhasil disetujui.`
          : `Pendaftaran ${reg.user?.name || 'peserta'} telah ditolak.`,
        'success'
      );
      fetchParticipants();
    } catch (error) {
      showToast(error.response?.data?.message || 'Gagal memperbarui status pendaftaran.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusStyle = (status) => {
    const lower = status?.toLowerCase();
    if (lower === 'approved') return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    if (lower === 'rejected' || lower === 'cancelled') {
      return 'bg-red-500/15 text-red-400 border-red-500/30';
    }
    return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  };

  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <div className="max-w-5xl mx-auto">
        <Link
          href="/organizer/events"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Acara Saya</span>
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">
            Verifikasi Pendaftar: {eventTitle || `Acara #${id}`}
          </h1>
          <p className="text-slate-400 text-sm">
            Setujui atau tolak pendaftaran peserta yang masuk untuk acara ini.
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="p-10 text-center text-slate-400 animate-pulse">
              Memuat data peserta...
            </div>
          ) : registrations.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              Belum ada peserta yang mendaftar ke acara ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Nama Peserta</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Aksi Verifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {registrations.map((reg) => {
                    const statusLower = reg.status?.toLowerCase() || 'pending';
                    const isUpdating = updatingId === reg.registration_id;

                    return (
                      <tr key={reg.registration_id} className="hover:bg-slate-800/40">
                        <td className="px-6 py-4 text-slate-400">#{reg.registration_id}</td>
                        <td className="px-6 py-4 font-medium text-white">
                          {reg.user?.name || `User #${reg.user_id}`}
                        </td>
                        <td className="px-6 py-4 text-slate-300">{reg.user?.email || '-'}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 text-xs font-semibold rounded-full border capitalize ${getStatusStyle(
                              statusLower
                            )}`}
                          >
                            {statusLower}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          {statusLower === 'cancelled' ? (
                            <span className="text-xs text-slate-500 italic">Dibatalkan peserta</span>
                          ) : (
                            <>
                              <button
                                disabled={isUpdating || statusLower === 'approved'}
                                onClick={() => handleUpdateStatus(reg, 'approved')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 disabled:opacity-40 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                              <button
                                disabled={isUpdating || statusLower === 'rejected'}
                                onClick={() => handleUpdateStatus(reg, 'rejected')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 disabled:opacity-40 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium cursor-pointer disabled:cursor-not-allowed"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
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