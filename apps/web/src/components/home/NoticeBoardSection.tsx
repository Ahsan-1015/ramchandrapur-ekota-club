'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, Pin, ArrowRight, Download, FileText } from 'lucide-react';
import { INotice } from '@ramchandrapur/types';
import { fetchApiJson, getCachedApiSnapshot, isSafeExternalUrl } from '@/lib/api';

export function NoticeBoardSection() {
  const [notices, setNotices] = useState<INotice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = getCachedApiSnapshot('/notices');
    if (cached?.success && Array.isArray(cached.data)) {
      setNotices(cached.data);
      setLoading(false);
    }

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
    <section className="py-20 px-6 max-w-7xl mx-auto w-full space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold tracking-widest uppercase">
            <Bell className="w-3.5 h-3.5" />
            <span>অফিশিয়াল নোটিশ বোর্ড</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-100">
            সাম্প্রতিক বিজ্ঞপ্তি ও সিদ্ধান্ত
          </h2>
          <p className="text-slate-400 text-sm max-w-xl">
            কার্যনির্বাহী পরিষদের অনুমোদিত সকল জরুরি সাধারণ সভা ও ক্লাবের নোটিশ।
          </p>
        </div>

        <Link
          href="/notices"
          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-400 font-semibold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all shrink-0"
        >
          সবগুলো নোটিশ আর্কাইভ <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center gap-3">
          <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
          নোটিশ বোর্ড লোড হচ্ছে...
        </div>
      ) : notices.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800/80 p-10 text-center rounded-3xl space-y-2">
          <Bell className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-slate-300 font-bold text-sm">কোনো অফিশিয়াল নোটিশ প্রকাশ করা হয়নি</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {notices.slice(0, 4).map((n) => {
            const noticeId = (n._id || n.id)!;
            return (
              <div
                key={noticeId}
                className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-3 shadow-xl relative overflow-hidden hover:border-slate-700 transition-all group"
              >
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center space-x-2">
                    {n.isPinned && <Pin className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />}
                    <span className="font-semibold text-cyan-400 uppercase tracking-wider bg-cyan-950/60 px-2.5 py-0.5 rounded-md border border-cyan-800/40">
                      {n.category}
                    </span>
                  </div>
                  <span className="text-slate-500">{n.date || 'সাম্প্রতিক'}</span>
                </div>

                <h3 className="text-lg font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
                  {n.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{n.content}</p>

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
    </section>
  );
}
