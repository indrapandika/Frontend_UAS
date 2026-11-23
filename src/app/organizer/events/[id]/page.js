'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

const DUMMY_PARTICIPANTS = [
  {
    id: 101,
    status: 'Pending',
    user: { name: 'Wahyu Pratama', email: 'wahyu@student.undiksha.ac.id' },
  },
  {
    id: 102,
    status: 'Approved',
    user: { name: 'Danvi Almasrazqi', email: 'danvi@student.undiksha.ac.id' },
  },
];

export default function EventParticipantsPage() {
  const { id } = useParams();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUsingDummy, setIsUsingDummy] = useState(false);

  const fetchParticipants = async () => {
    try {
      const res = await api.get(`/events/${id}/registrations`);
      const data = res.data.data || res.data;
      setRegistrations(Array.isArray(data) ? data : DUMMY_PARTICIPANTS);
    } catch (error) {
      setRegistrations(DUMMY_PARTICIPANTS);
      setIsUsingDummy(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchParticipants();
  }, [id]);

  const handleUpdateStatus = async (registrationId, newStatus) => {
    try {
      await api.patch(`/registrations/${registrationId}/status`, { status: newStatus });
      fetchParticipants();
    } catch (error) {
      if (isUsingDummy) {
        setRegistrations((prev) =>
          prev.map((item) =>
            item.id === registrationId ? { ...item, status: newStatus } : item
          )
        );
      } else {
        alert(error.response?.data?.message || 'Gagal memperbarui status pendaftaran.');
      }
    }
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
          <h1 className="text-2xl font-bold text-white">Verifikasi Pendaftar Acara #{id}</h1>
          <p className="text-slate-400 text-sm">
            Setujui pendaftaran agar sistem menerbitkan tiket digital peserta secara otomatis.
          </p>
        </div>

        {isUsingDummy && (
          <div className="mb-6 px-4 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            Mode Pratinjau: Menampilkan data pendaftar contoh karena API Laravel belum terhubung.
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-slate-400">Memuat data peserta...</div>
          ) : registrations.length === 0 ? (
            <div className="p-10 text-center text-slate-400">Belum ada peserta yang mendaftar.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4">Nama Peserta</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Aksi Verifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {registrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-slate-800/40">
                      <td className="px-6 py-4 font-medium text-white">
                        {reg.user?.name || 'Peserta'}
                      </td>
                      <td className="px-6 py-4 text-slate-300">{reg.user?.email || '-'}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-full border ${
                            reg.status === 'Approved'
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : reg.status === 'Rejected'
                              ? 'bg-red-500/15 text-red-400 border-red-500/30'
                              : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {reg.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleUpdateStatus(reg.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium cursor-pointer"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(reg.id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}