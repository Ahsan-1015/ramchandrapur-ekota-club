'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, Pin, ArrowLeft, Download, FileText } from 'lucide-react';
import { INotice } from '@ramchandrapur/types';
import { fetchApiJson, isSafeExternalUrl } from '@/lib/api';

export default function PublicNoticesPage() {
  const [notices, setNotices] = useState<INotice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApiJson('/notices')
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setNotices(data.data);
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

      <main className="max-w-4xl mx-auto py-16 px-6 space-y-10 w-full">
        <div className="text-center space-y-4">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
            অফিশিয়াল নোটিশ বোর্ড (Live DB)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-100">
            বিজ্ঞপ্তি ও ঘোষণার আর্কাইভ
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm">
            কার্যনির্বাহী পরিষদের অনুমোদিত সকল অফিশিয়াল নোটিশ ও সার্কুলার।
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
            নোটিশ বোর্ড ডাটাবেস থেকে লোড হচ্ছে...
          </div>
        ) : notices.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800/80 p-12 text-center rounded-3xl space-y-3">
            <Bell className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-slate-300 font-bold text-base">কোনো অফিশিয়াল নোটিশ প্রকাশ করা হয়নি</h3>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((n) => {
              const noticeId = (n._id || n.id)!;
              return (
                <div key={noticeId} className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-3 shadow-xl relative">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2">
                      {n.isPinned && <Pin className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />}
                      <span className="font-semibold text-emerald-400 uppercase tracking-wider bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-800/40">
                        {n.category}
                      </span>
                    </div>
                    <span className="text-slate-500">{n.date || 'সাম্প্রতিক'}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-100">{n.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{n.content}</p>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <span>প্রকাশক: {n.publisherRole || 'সাধারণ সম্পাদক'}</span>
                    {isSafeExternalUrl(n.attachmentUrl) && (
                      <a
                        href={n.attachmentUrl!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF সংযুক্তি
                      </a>
                    )}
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
