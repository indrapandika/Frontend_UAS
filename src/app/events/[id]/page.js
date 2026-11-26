// 'use client';

// import { useState, useEffect, useCallback } from 'react';
// import { useParams } from 'next/navigation';
// import Link from 'next/link';
// import api from '@/api/axios';
// import { useAuth } from '@/context/AuthContext';
// import { useToast } from '@/context/ToastContext';
// import { ArrowLeft, Calendar, User, Users, Tag, Info, CheckCircle } from 'lucide-react';

// export default function EventDetailPage() {
//   const { id } = useParams();
//   const { user, role } = useAuth();
//   const { showToast } = useToast();

//   const [event, setEvent] = useState(null);
//   const [myRegistration, setMyRegistration] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [isRegistering, setIsRegistering] = useState(false);
//   const [error, setError] = useState('');

//   const fetchEventData = useCallback(async () => {
//     try {
//       const eventRes = await api.get(`/events/${id}`);
//       setEvent(eventRes.data.data || eventRes.data);

//       if (user?.user_id && role === 'participant') {
//         const regRes = await api.get('/registrations');
//         const regList = Array.isArray(regRes.data) ? regRes.data : regRes.data.data || [];
//         const activeReg = regList.find(
//           (r) =>
//             Number(r.event_id) === Number(id) &&
//             Number(r.user_id) === Number(user.user_id) &&
//             ['pending', 'approved'].includes(r.status?.toLowerCase())
//         );
//         setMyRegistration(activeReg || null);
//       }
//     } catch (err) {
//       setError('Acara tidak ditemukan atau gagal dimuat dari server.');
//     } finally {
//       setLoading(false);
//     }
//   }, [id, user, role]);

//   useEffect(() => {
//     if (id) fetchEventData();
//   }, [id, fetchEventData]);

//   const handleRegister = async () => {
//     if (!user?.user_id) return;
//     setIsRegistering(true);

//     try {
//       const res = await api.post('/registrations', {
//         event_id: Number(id),
//         user_id: Number(user.user_id),
//         status: 'pending',
//       });
//       setMyRegistration(res.data);
//       showToast('Pendaftaran berhasil dikirim! Menunggu persetujuan Organizer.', 'success');
//       fetchEventData();
//     } catch (err) {
//       const msg = err.response?.data?.message || 'Gagal mendaftar acara. Coba lagi nanti.';
//       showToast(msg, 'error');
//     } finally {
//       setIsRegistering(false);
//     }
//   };

//   if (loading) {
//     return <div className="py-16 text-center text-slate-400 animate-pulse">Memuat detail acara...</div>;
//   }

//   if (error || !event) {
//     return (
//       <div className="max-w-2xl mx-auto py-12 text-center space-y-4">
//         <p className="text-red-400">{error || 'Acara tidak ditemukan.'}</p>
//         <Link href="/" className="inline-flex items-center gap-2 text-sm text-blue-400 hover:underline">
//           <ArrowLeft className="w-4 h-4" />
//           Kembali ke Katalog
//         </Link>
//       </div>
//     );
//   }

//   const registered = event.registrations_count || 0;
//   const quota = Number(event.quota) || 0;
//   const sisaKuota = Math.max(0, quota - registered);
//   const isFull = quota > 0 && sisaKuota <= 0;
//   const fillPercent = quota > 0 ? Math.min(100, Math.round((registered / quota) * 100)) : 0;

//   return (
//     <div className="max-w-5xl mx-auto">
//       <Link
//         href="/"
//         className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
//       >
//         <ArrowLeft className="w-4 h-4" />
//         <span>Kembali ke Katalog Acara</span>
//       </Link>

//       <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12">
//         {/* Kolom Kiri (5/12): Poster A4 */}
//         <div className="md:col-span-5 bg-slate-950 border-b md:border-b-0 md:border-r border-slate-800 p-6 flex items-center justify-center">
//           <div className="w-full max-w-[340px] aspect-[210/297] rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center">
//             {event.poster_url ? (
//               <img
//                 src={event.poster_url}
//                 alt={event.title}
//                 className="w-full h-full object-cover"
//               />
//             ) : (
//               <span className="text-xs text-slate-600 uppercase tracking-wider">
//                 Belum Ada Poster A4
//               </span>
//             )}
//           </div>
//         </div>

//         {/* Kolom Kanan (7/12): Judul, Informasi & Aksi */}
//         <div className="md:col-span-7 flex flex-col justify-between">
//           {/* Header Judul */}
//           <div className="p-6 sm:p-8 bg-gradient-to-br from-blue-950/70 via-slate-900 to-slate-950 border-b border-slate-800">
//             <div className="flex flex-wrap items-center gap-2.5 mb-4">
//               <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30">
//                 <Tag className="w-3.5 h-3.5" />
//                 {event.category?.category_name || `Kategori #${event.category_id}`}
//               </span>
//               <span className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-300 capitalize">
//                 Status: {event.status || 'draft'}
//               </span>
//               <span
//                 className={`px-3 py-1 text-xs font-semibold rounded-lg ${
//                   isFull
//                     ? 'bg-red-500/15 text-red-400 border border-red-500/30'
//                     : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
//                 }`}
//               >
//                 {isFull ? 'Kuota Penuh' : `Tersedia ${sisaKuota} Kursi`}
//               </span>
//             </div>

//             <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
//               {event.title}
//             </h1>
//           </div>

//           {/* Detail Info, Progress Bar & Tombol Aksi */}
//           <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
//             <div className="space-y-6">
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
//                 <div className="sm:col-span-2 p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
//                   <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
//                     <Calendar className="w-4 h-4 text-blue-400" />
//                     <span>Jadwal Pelaksanaan</span>
//                   </div>
//                   <div className="text-sm font-semibold text-white">{event.event_datetime}</div>
//                 </div>

//                 <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
//                   <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
//                     <User className="w-4 h-4 text-blue-400" />
//                     <span>Penyelenggara</span>
//                   </div>
//                   <div className="text-sm font-semibold text-white">
//                     {event.organizer?.name || `Organizer #${event.organizer_id}`}
//                   </div>
//                 </div>

//                 <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
//                   <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
//                     <Users className="w-4 h-4 text-blue-400" />
//                     <span>Kapasitas Kuota</span>
//                   </div>
//                   <div className="text-sm font-semibold text-white">
//                     {registered} / {quota} Peserta ({fillPercent}%)
//                   </div>
//                 </div>
//               </div>

//               <div>
//                 <div className="flex justify-between text-xs text-slate-400 mb-2">
//                   <span>Keterisian Kuota</span>
//                   <span>{fillPercent}%</span>
//                 </div>
//                 <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden">
//                   <div
//                     className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full transition-all"
//                     style={{ width: `${fillPercent}%` }}
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Area Aksi Pendaftaran */}
//             <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//               {!user ? (
//                 <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4">
//                   <p className="text-sm text-slate-400 flex items-center gap-2">
//                     <Info className="w-4 h-4 text-blue-400 shrink-0" />
//                     Silakan login sebagai Participant untuk mendaftar acara ini.
//                   </p>
//                   <Link
//                     href="/login"
//                     className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl text-center shrink-0 transition-colors"
//                   >
//                     Login untuk Daftar
//                   </Link>
//                 </div>
//               ) : role === 'participant' ? (
//                 myRegistration ? (
//                   <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
//                     <div className="flex items-center gap-2.5 text-sm text-emerald-300">
//                       <CheckCircle className="w-5 h-5 shrink-0" />
//                       <span>
//                         Anda sudah terdaftar di acara ini (Status:{' '}
//                         <strong className="uppercase">{myRegistration.status}</strong>).
//                       </span>
//                     </div>
//                     <Link
//                       href="/participant/registrations"
//                       className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg text-center shrink-0 transition-colors"
//                     >
//                       Lihat Pendaftaran Saya
//                     </Link>
//                   </div>
//                 ) : (
//                   <button
//                     type="button"
//                     disabled={isFull || isRegistering}
//                     onClick={handleRegister}
//                     className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
//                   >
//                     {isFull
//                       ? 'Kuota Sudah Penuh'
//                       : isRegistering
//                       ? 'Memproses Pendaftaran...'
//                       : 'Daftar Acara Sekarang'}
//                   </button>
//                 )
//               ) : (
//                 <p className="text-sm text-slate-400">
//                   Anda masuk sebagai <strong className="text-white uppercase">{role}</strong>. Pendaftaran acara hanya tersedia untuk akun Participant.
//                 </p>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import EventDetailClient from './EventDetailClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

async function getEventById(id) {
  try {
    const res = await fetch(`${API_URL}/events/${id}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json.data || json;
  } catch (error) {
    return null;
  }
}

// Dynamic SEO Metadata per Acara
export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) {
    return {
      title: 'Acara Tidak Ditemukan',
      description: 'Halaman acara yang Anda cari tidak tersedia di EventHub.',
    };
  }

  const categoryName = event.category?.category_name || 'Acara Kampus';
  const organizerName = event.organizer?.name || 'EventHub';
  const description = `Ikuti ${event.title} (${categoryName}) yang diselenggarakan oleh ${organizerName} pada ${event.event_datetime}. Kuota ${event.quota} peserta — daftar sekarang dan dapatkan tiket QR Code.`;

  return {
    title: event.title,
    description,
    keywords: [event.title, categoryName, organizerName, 'EventHub', 'acara kampus'],
    alternates: {
      canonical: `/events/${event.event_id}`,
    },
    openGraph: {
      title: `${event.title} | EventHub`,
      description,
      type: 'article',
      url: `/events/${event.event_id}`,
      images: event.poster_url
        ? [
            {
              url: event.poster_url,
              alt: `Poster ${event.title}`,
            },
          ]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${event.title} | EventHub`,
      description,
      images: event.poster_url ? [event.poster_url] : [],
    },
  };
}

export default async function EventDetailPage({ params }) {
  const { id } = await params;
  const event = await getEventById(id);

  // Structured Data JSON-LD (Schema.org Event) untuk Rich Results Google
  const jsonLd = event
    ? {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: event.title,
        startDate: event.event_datetime?.replace(' ', 'T'),
        eventStatus:
          event.status === 'cancelled'
            ? 'https://schema.org/EventCancelled'
            : 'https://schema.org/EventScheduled',
        image: event.poster_url ? [event.poster_url] : undefined,
        organizer: {
          '@type': 'Organization',
          name: event.organizer?.name || 'EventHub',
        },
        maximumAttendeeCapacity: Number(event.quota) || undefined,
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <EventDetailClient eventId={id} initialEvent={event} />
    </>
  );
}