'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import { Calendar, MapPin, Users, Search, Sparkles, ArrowUpRight } from 'lucide-react';

const DUMMY_EVENTS = [
  {
    id: 1,
    title: 'Technology Innovation Seminar 2026',
    description: 'Seminar nasional membahas tren kecerdasan buatan dan pengembangan aplikasi web modern.',
    category: { id: 1, name: 'Seminar' },
    location: 'Auditorium Undiksha, Singaraja',
    date: '2026-12-20 09:00:00',
    quota: 100,
    registered_count: 72,
    status: 'Published',
  },
  {
    id: 2,
    title: 'Workshop Fullstack Laravel & React',
    description: 'Pelatihan intensif membangun REST API dan antarmuka interaktif dari nol.',
    category: { id: 2, name: 'Workshop' },
    location: 'Lab Komputer FTK',
    date: '2026-12-27 13:00:00',
    quota: 50,
    registered_count: 50,
    status: 'Published',
  },
  {
    id: 3,
    title: 'Hackathon & UI/UX Design Competition',
    description: 'Kompetisi pengembangan solusi digital inovatif antar mahasiswa tingkat nasional.',
    category: { id: 3, name: 'Kompetisi' },
    location: 'Gedung Seminar Umum',
    date: '2027-01-10 08:30:00',
    quota: 80,
    registered_count: 34,
    status: 'Published',
  },
];

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [isUsingDummy, setIsUsingDummy] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get('/events');
        const data = res.data.data || res.data;
        setEvents(Array.isArray(data) ? data : DUMMY_EVENTS);
      } catch (error) {
        setEvents(DUMMY_EVENTS);
        setIsUsingDummy(true);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const categories = ['All', ...new Set(events.map((e) => e.category?.name).filter(Boolean))];

  const filteredEvents = events.filter((event) => {
    const matchTitle = event.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'All' || event.category?.name === selectedCategory;
    return matchTitle && matchCategory;
  });

  return (
    <div className="space-y-8">
      {/* Hero Banner Modern */}
      <div className="relative rounded-3xl bg-gradient-to-br from-blue-950/90 via-slate-900 to-slate-950 border border-slate-800/90 p-8 sm:p-12 overflow-hidden shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-medium mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Platform Manajemen Acara Kampus</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Temukan & Ikuti{' '}
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Acara Inspiratif
            </span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-7">
            Daftar seminar, workshop, dan kompetisi dalam hitungan detik. Dapatkan tiket digital QR Code tanpa antre manual.
          </p>

          {/* Bar Pencarian Terintegrasi */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder="Cari seminar, workshop, atau kompetisi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 shadow-inner"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'Semua Kategori' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isUsingDummy && (
        <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
          Mode Pratinjau: Menampilkan data contoh karena server API Laravel (`127.0.0.1:8000`) belum terhubung.
        </div>
      )}

      {/* Grid Daftar Acara */}
      {loading ? (
        <div className="text-slate-400 py-16 text-center animate-pulse">Memuat katalog acara...</div>
      ) : filteredEvents.length === 0 ? (
        <div className="text-slate-400 py-16 text-center bg-slate-900/50 border border-slate-800 rounded-2xl">
          Tidak ada acara yang sesuai dengan pencarian Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const registered = event.registered_count || 0;
            const sisaKuota = Math.max(0, event.quota - registered);
            const isFull = sisaKuota <= 0;
            const fillPercent = Math.min(100, Math.round((registered / event.quota) * 100));

            return (
              <div
                key={event.id}
                className="group bg-slate-900/80 backdrop-blur-sm border border-slate-800/90 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-blue-500/40 hover:-translate-y-1 transition-all duration-300 shadow-lg"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 text-xs font-semibold rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30">
                      {event.category?.name || 'Umum'}
                    </span>
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg ${
                        isFull
                          ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                          : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {isFull ? 'Kuota Penuh' : `Sisa ${sisaKuota} Kursi`}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
                    {event.title}
                  </h2>
                  <p className="text-slate-400 text-sm mb-5 line-clamp-2 leading-relaxed">
                    {event.description}
                  </p>

                  <div className="space-y-2.5 text-xs text-slate-300 mb-5">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>{event.date}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>{event.location}</span>
                    </div>
                  </div>

                  {/* Progress Bar Kuota Peserta */}
                  <div className="pt-3 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-400" />
                        Terisi {registered} / {event.quota}
                      </span>
                      <span className="font-semibold text-slate-300">{fillPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isFull
                            ? 'bg-red-500'
                            : fillPercent > 80
                            ? 'bg-amber-400'
                            : 'bg-gradient-to-r from-blue-500 to-cyan-400'
                        }`}
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800/80">
                  <Link
                    href={`/events/${event.id}`}
                    className="w-full py-2.5 bg-slate-800 hover:bg-blue-600 text-white text-sm font-medium rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Lihat Detail Acara</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}