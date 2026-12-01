'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import { Calendar, User, Users, Search, Sparkles, ArrowUpRight } from 'lucide-react';

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, categoriesRes] = await Promise.all([
          api.get('/events'),
          api.get('/categories'),
        ]);

        const eventsData = eventsRes.data.data || eventsRes.data;
        const categoriesData = categoriesRes.data.data || categoriesRes.data;

        setEvents(Array.isArray(eventsData) ? eventsData : []);
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      } catch (err) {
        setError('Gagal memuat data acara dari server. Pastikan Laravel API sedang berjalan.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getCategoryName = (event) => {
    if (event.category?.category_name) return event.category.category_name;
    const found = categories.find((c) => Number(c.category_id) === Number(event.category_id));
    return found?.category_name || 'Umum';
  };

  const filteredEvents = events.filter((event) => {
    const matchTitle = (event.title || '').toLowerCase().includes(search.toLowerCase());
    const catName = getCategoryName(event);
    const matchCategory = selectedCategory === 'All' || catName === selectedCategory;
    return matchTitle && matchCategory;
  });

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-blue-950/90 via-slate-900 to-slate-950 border border-slate-800/90 p-8 sm:p-12 overflow-hidden shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-medium mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Platform Manajemen Acara</span>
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
              <option value="All">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_name}>
                  {cat.category_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-slate-400 py-16 text-center animate-pulse">Memuat katalog acara...</div>
      ) : filteredEvents.length === 0 ? (
        <div className="text-slate-400 py-16 text-center bg-slate-900/50 border border-slate-800 rounded-2xl">
          Belum ada acara yang tersedia atau sesuai dengan pencarian Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const soldTickets = Number(event.tickets_sold ?? event.registrations_count ?? 0);
            const remainingSeats = Math.max(0, Number(event.quota || 0) - soldTickets);
            const eventId = event.event_id;
            const registered = event.registrations_count || 0;
            const quota = Number(event.quota) || 0;
            const sisaKuota = Math.max(0, quota - registered);
            const isFull = quota > 0 && sisaKuota <= 0;
            const fillPercent = quota > 0 ? Math.min(100, Math.round((registered / quota) * 100)) : 0;

            return (
              <div
                key={eventId}
                className="group bg-slate-900/80 backdrop-blur-sm border border-slate-800/90 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-blue-500/40 hover:-translate-y-1 transition-all duration-300 shadow-lg"
              >
                {/* Thumbnail Poster Acara */}
                <div className="relative w-full aspect-[210/297] bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 border-b border-slate-800/80 overflow-hidden">
                  {event.poster_url ? (
                    <img
                      src={event.poster_url}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 text-xs font-medium tracking-wide uppercase p-6 text-center">
                      <span>{getCategoryName(event)}</span>
                      <span className="text-[10px] text-slate-700 mt-1">Poster A4 • EMS Kampus</span>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 text-xs font-semibold rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/30">
                      {getCategoryName(event)}
                    </span>
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg capitalize ${
                        isFull
                          ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                          : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {remainingSeats > 0 ? `Sisa ${remainingSeats} Kursi` : 'Penuh'}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white mb-4 line-clamp-2 group-hover:text-blue-400 transition-colors">
                    {event.title}
                  </h2>

                  <div className="space-y-2.5 text-xs text-slate-300 mb-5">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>{event.event_datetime}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <User className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>Penyelenggara: {event.organizer?.name || `Organizer #${event.organizer_id}`}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-400" />
                        Terisi {registered} / {quota}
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

                <div className="text-sm font-bold text-emerald-400">
                  {Number(event.effective_price ?? event.price) > 0
                    ? `Rp ${Number(event.effective_price ?? event.price).toLocaleString('id-ID')}`
                    : 'Gratis'}
                </div>

                <div className="px-6 py-4 bg-slate-950/60 border-t border-slate-800/80">
                  <Link
                    href={`/events/${event.slug || event.event_id}`}
                    // href={`/events/${eventId}`}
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