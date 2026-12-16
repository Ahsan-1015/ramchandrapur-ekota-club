'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Clock, ArrowRight, QrCode } from 'lucide-react';
import { IEvent } from '@ramchandrapur/types';
import { fetchApiJson, getCachedApiSnapshot } from '@/lib/api';

export function UpcomingEventsSection() {
  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = getCachedApiSnapshot('/events');
    if (cached?.success && Array.isArray(cached.data)) {
      setEvents(cached.data);
      setLoading(false);
    }

    fetchApiJson('/events')
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setEvents(data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const activeEvents = events.filter((e) => e.status === 'UPCOMING' || e.status === 'ONGOING');

  return (
    <section className="py-20 px-6 max-w-7xl mx-auto w-full space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold tracking-widest uppercase">
            <Calendar className="w-3.5 h-3.5" />
            <span>সামাজিক ইভেন্টসূচি</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-100">
            আসন্ন ও চলমান ক্লাব ইভেন্টসমূহ
          </h2>
          <p className="text-slate-400 text-sm max-w-xl">
            ক্রীড়া প্রতিযোগিতা, রক্তদান শিবিরের তারিখ ও স্থান সংক্রান্ত লাইভ আপডেট।
          </p>
        </div>

        <Link
          href="/events"
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-400 font-semibold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all shrink-0"
        >
          সবগুলো ইভেন্ট দেখুন <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center gap-3">
          <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
          ইভেন্টসমূহ লোড হচ্ছে...
        </div>
      ) : activeEvents.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800/80 p-10 text-center rounded-3xl space-y-2">
          <Calendar className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-slate-300 font-bold text-sm">বর্তমানে কোনো আগামী ইভেন্ট নেই</p>
          <p className="text-slate-500 text-xs">নতুন ইভেন্ট ঘোষিত হলে এখানে প্রদর্শিত হবে</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {activeEvents.slice(0, 4).map((ev) => {
            const eventId = (ev._id || ev.id)!;
            return (
              <div
                key={eventId}
                className="bg-slate-900/80 border border-slate-800 p-7 rounded-3xl space-y-4 shadow-xl relative overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-all duration-300 group"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {ev.status}
                    </span>
                    <span className="text-xs font-mono text-slate-400">বাজেট: ৳ {Number(ev.budget || 0).toLocaleString()}</span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-100 group-hover:text-amber-400 transition-colors">
                    {ev.title}
                  </h3>

                  {ev.description && <p className="text-xs text-slate-400 line-clamp-2">{ev.description}</p>}

                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{ev.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>{ev.date} • {ev.time}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex justify-between items-center text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-emerald-400" /> ডিজিটাল QR উপস্থিতি অন্তর্ভুক্ত
                  </span>
                  <Link
                    href="/dashboard/events"
                    className="text-amber-400 hover:underline font-semibold flex items-center gap-1"
                  >
                    বিস্তারিত <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
