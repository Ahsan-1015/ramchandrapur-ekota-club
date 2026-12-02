'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Clock, ArrowLeft, ShieldCheck, QrCode } from 'lucide-react';
import { IEvent } from '@ramchandrapur/types';
import { apiUrl } from '@/lib/api';

export default function PublicEventsPage() {
  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(apiUrl('/events'))
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setEvents(data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-extrabold text-sm">
              REC
            </div>
            <span className="font-bold text-lg text-slate-100">রামচন্দ্রপুর একতা ক্লাব</span>
          </Link>
          <Link href="/" className="text-xs text-emerald-400 hover:underline flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> হোমপেজে ফিরে যান
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto py-16 px-6 space-y-10 w-full">
        <div className="text-center space-y-4">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
            সামাজিক অনুষ্ঠান ও ক্রিয়া (Live DB)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-100">
            আসন্ন ও চলমান ইভেন্টসমূহ
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm">
            রামচন্দ্রপুর একতা ক্লাব পরিচালিত সকল জনকল্যাণমূলক ও খেলাধুলা আয়োজনের সময়সূচি।
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
            ইভেন্টসমূহ ডাটাবেস থেকে লোড হচ্ছে...
          </div>
        ) : events.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800/80 p-12 text-center rounded-3xl space-y-3">
            <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-slate-300 font-bold text-base">কোনো ইভেন্ট যুক্ত করা হয়নি</h3>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {events.map((ev) => {
              const eventId = (ev._id || ev.id)!;
              return (
                <div key={eventId} className="bg-slate-900/80 border border-slate-800 p-8 rounded-3xl space-y-4 shadow-xl flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold uppercase">
                        {ev.status}
                      </span>
                      <span className="text-xs font-mono text-slate-400">বাজেট: ৳ {Number(ev.budget || 0).toLocaleString()}</span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-100">{ev.title}</h3>
                    {ev.description && <p className="text-xs text-slate-400 leading-relaxed">{ev.description}</p>}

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

                  <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-emerald-400" /> উপস্থিতি রেকর্ড: {ev.attendeesCount || 0} জন
                    </span>
                    <Link href="/dashboard/events" className="text-emerald-400 hover:underline font-semibold">
                      উপস্থিতি স্ক্যান করুন
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
