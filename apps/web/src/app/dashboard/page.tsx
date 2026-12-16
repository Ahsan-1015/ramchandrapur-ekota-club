'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRbac } from '@/lib/rbac';
import { 
  Users, 
  Wallet, 
  Calendar, 
  ShieldCheck, 
  QrCode, 
  Droplet, 
  Bell, 
  UserCheck, 
  PlusCircle, 
  FileText,
  User,
  Vote,
  ArrowRight,
  Download
} from 'lucide-react';
import QRCode from 'qrcode';
import { QrCodeImage } from '@/components/QrCodeImage';
import { IEvent, INotice, IPoll } from '@ramchandrapur/types';
import { fetchApiJson } from '@/lib/api';

export default function DashboardOverviewPage() {
  const { activeRole, userEmail } = useRbac();
  const [summary, setSummary] = useState<{ totalIncome: number; totalExpense: number; balance: number } | null>(null);
  const [membersCount, setMembersCount] = useState<number>(0);
  const [events, setEvents] = useState<IEvent[]>([]);
  const [notices, setNotices] = useState<INotice[]>([]);
  const [polls, setPolls] = useState<IPoll[]>([]);
  const [myProfile, setMyProfile] = useState<any>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const emailToUse = userEmail || localStorage.getItem('user_email') || '';
        const [sumData, memData, evtData, notData, pollData, profData] = await Promise.all([
          fetchApiJson('/finance/summary').catch(() => null),
          fetchApiJson('/members').catch(() => null),
          fetchApiJson('/events').catch(() => null),
          fetchApiJson('/notices').catch(() => null),
          fetchApiJson('/voting').catch(() => null),
          emailToUse ? fetchApiJson(`/members/profile/me?email=${encodeURIComponent(emailToUse)}`).catch(() => null) : Promise.resolve(null),
        ]);

        if (sumData?.success) setSummary(sumData.data);
        if (memData?.success && Array.isArray(memData.data)) setMembersCount(memData.data.length);
        if (evtData?.success && Array.isArray(evtData.data)) setEvents(evtData.data);
        if (notData?.success && Array.isArray(notData.data)) setNotices(notData.data);
        if (pollData?.success && Array.isArray(pollData.data)) setPolls(pollData.data);
        if (profData?.success) setMyProfile(profData.data);
      } catch (err) {
        console.error('Failed to load dashboard overview data:', err);
      }
    }
    fetchData();
  }, [userEmail]);

  const userName = myProfile?.fullNameBn || (userEmail ? userEmail.split('@')[0] : 'ক্লাব সদস্য');
  const membershipId = myProfile?.membershipId || 'REC-2026-MEMBER';
  const bloodGroup = myProfile?.bloodGroup || 'O+';
  const photoUrl = myProfile?.photoUrl || '';

  const upcomingEvents = events.filter((e) => e.status === 'UPCOMING' || e.status === 'ONGOING');

  return (
    <div className="space-y-8">
      {/* 1. SUPER ADMIN DASHBOARD */}
      {activeRole === 'SUPER_ADMIN' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <div className="flex justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>মোট নিবন্ধিত সদস্য</span>
                <Users className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-bold text-slate-100">{membersCount} জন</div>
              <p className="text-xs text-emerald-400 font-medium">সক্রিয় ডাটাবেস রেকর্ড</p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <div className="flex justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>বর্তমান ক্লাব ফান্ড</span>
                <Wallet className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-3xl font-bold text-slate-100">
                ৳ {summary ? summary.balance.toLocaleString() : '0'}
              </div>
              <p className="text-xs text-cyan-400 font-medium">১০০% মেম্বারশিপ স্বচ্ছতা</p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <div className="flex justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>আসন্ন ইভেন্ট</span>
                <Calendar className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-3xl font-bold text-slate-100">{upcomingEvents.length} টি</div>
              <p className="text-xs text-purple-400 font-medium">বার্ষিক ক্রীড়া ও কার্যক্রম</p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-2">
              <div className="flex justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>সক্রিয় পোল / নির্বাচন</span>
                <Vote className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-bold text-amber-400">{polls.length} টি</div>
              <p className="text-xs text-amber-400 font-medium">গণতান্ত্রিক মতামত গ্রহণ</p>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-100 text-base">দ্রুত অ্যাকশন (Quick Actions)</h3>
              <p className="text-xs text-slate-400">সদস্য ডিরেক্টরি, অর্থনৈতিক ভাউচার বা নতুন নোটিশ নির্বাচন করুন</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard/members"
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all"
              >
                <UserCheck className="w-4 h-4" /> সদস্য ম্যানেজ করুন
              </Link>
              <Link
                href="/dashboard/finance"
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all border border-slate-700"
              >
                <PlusCircle className="w-4 h-4" /> ভাউচার যোগ করুন
              </Link>
              <Link
                href="/dashboard/notices"
                className="bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-400 font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all"
              >
                <Bell className="w-4 h-4" /> নোটিশ দিন
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRESIDENT DASHBOARD */}
      {activeRole === 'PRESIDENT' && (
        <div className="space-y-8">
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-4">
            <h3 className="font-bold text-slate-100 text-lg flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> সভাপতি নির্বাহী প্যানেল
            </h3>
            <p className="text-xs text-slate-400">
              আপনি সভাপতির দায়িত্বে আছেন। নতুন সদস্য অনুমোদন, ক্লাব বাজেট ও সিদ্ধান্ত পরিচালনা করুন।
            </p>
            <div className="flex gap-3 pt-2">
              <Link
                href="/dashboard/members"
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all"
              >
                <UserCheck className="w-4 h-4" /> সদস্য ডিরেক্টরি ও ভূমিকা আপডেট
              </Link>
              <Link
                href="/dashboard/finance"
                className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all"
              >
                <Wallet className="w-4 h-4" /> আর্থিক স্টেটমেন্ট দেখুন
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 3. SECRETARY DASHBOARD */}
      {activeRole === 'SECRETARY' && (
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-4">
          <h3 className="font-bold text-slate-100 text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" /> সাধারণ সম্পাদক প্যানেল
          </h3>
          <p className="text-xs text-slate-400">
            সভা আহ্বান, কার্যবিবরণী ও ক্লাব নোটিশ প্রকাশ করুন।
          </p>
          <div className="flex gap-3 pt-2">
            <Link
              href="/dashboard/notices"
              className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all"
            >
              <Bell className="w-4 h-4" /> নতুন নোটিশ প্রকাশ করুন
            </Link>
            <Link
              href="/dashboard/events"
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all"
            >
              <Calendar className="w-4 h-4" /> ইভেন্ট আয়োজন করুন
            </Link>
          </div>
        </div>
      )}

      {/* 4. TREASURER DASHBOARD */}
      {activeRole === 'TREASURER' && (
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-4">
          <h3 className="font-bold text-slate-100 text-lg flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-400" /> কোষাধ্যক্ষ প্যানেল
          </h3>
          <p className="text-xs text-slate-400">
            আর্থিক রেজিস্টার পরিচালনা এবং নতুন আয়/ব্যয় ভাউচার প্রবেশ করুন।
          </p>
          <div className="flex gap-3 pt-2">
            <Link
              href="/dashboard/finance"
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all"
            >
              <PlusCircle className="w-4 h-4" /> নতুন ভাউচার রেজিস্টার
            </Link>
          </div>
        </div>
      )}

      {/* 5. GENERAL MEMBER & DIGITAL CARD PORTAL */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Digital ID Card */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-6 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-2">
              <User className="w-5 h-5 text-emerald-400" />
              <span className="font-bold text-sm text-slate-100">আমার ডিজিটাল আইডি কার্ড</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2.5 py-1 rounded-full font-bold">
              {membershipId}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 rounded-2xl bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-400 font-extrabold text-xl overflow-hidden shadow-lg shrink-0">
              {photoUrl ? (
                <img src={photoUrl} alt={userName} className="w-full h-full object-cover" />
              ) : (
                userName.substring(0, 2).toUpperCase()
              )}
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-100 text-base">{userName}</h3>
              <p className="text-xs text-emerald-400 font-semibold">{userEmail}</p>
              <p className="text-xs text-rose-400 font-semibold flex items-center gap-1">
                <Droplet className="w-3 h-3 fill-current text-rose-500" /> রক্তে গ্রুপ: {bloodGroup} (স্বচ্ছাসেবী রক্তদাতা)
              </p>
              <Link href="/dashboard/settings" className="text-[11px] text-cyan-400 underline block pt-1">
                ✏️ প্রোফাইল ও ছবি পরিবর্তন করুন
              </Link>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">QR Attendance Token</span>
              <span className="text-xs text-slate-300 font-mono block">{membershipId}</span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const qrDataUrl = await QRCode.toDataURL(membershipId, { width: 320, margin: 2 });
                    const canvas = document.createElement('canvas');
                    canvas.width = 640;
                    canvas.height = 360;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return;
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.fillStyle = '#10b981';
                    ctx.fillRect(0, 0, canvas.width, 10);
                    ctx.fillStyle = '#f8fafc';
                    ctx.font = 'bold 24px sans-serif';
                    ctx.fillText('Ramchandrapur Ekota Club', 32, 56);
                    ctx.fillStyle = '#34d399';
                    ctx.font = '14px monospace';
                    ctx.fillText('OFFICIAL DIGITAL MEMBER ID', 32, 82);
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold 26px sans-serif';
                    ctx.fillText(userName, 32, 155);
                    ctx.fillStyle = '#94a3b8';
                    ctx.font = '16px monospace';
                    ctx.fillText(`ID: ${membershipId}`, 32, 195);
                    ctx.fillStyle = '#fb7185';
                    ctx.font = 'bold 16px sans-serif';
                    ctx.fillText(`Blood Group: ${bloodGroup}`, 32, 228);
                    ctx.fillStyle = '#64748b';
                    ctx.font = '13px sans-serif';
                    ctx.fillText('Chatmohar, Pabna, Bangladesh', 32, 320);

                    const img = new Image();
                    img.onload = () => {
                      ctx.fillStyle = '#ffffff';
                      ctx.fillRect(420, 90, 184, 184);
                      ctx.drawImage(img, 430, 100, 164, 164);
                      const link = document.createElement('a');
                      link.download = `${membershipId}-id-card.png`;
                      link.href = canvas.toDataURL('image/png');
                      link.click();
                    };
                    img.src = qrDataUrl;
                  } catch (err) {
                    console.error('Failed to download ID card', err);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 pt-1"
              >
                <Download className="w-3.5 h-3.5" /> ডিজিটাল আইডি কার্ড ডাউনলোড
              </button>
            </div>
            <div className="w-20 h-20 bg-white rounded-xl p-1.5 flex items-center justify-center shrink-0">
              <QrCodeImage value={membershipId} size={72} className="w-full h-full" />
            </div>
          </div>
        </div>

        {/* Notices Board Widget */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-400" /> সাম্প্রতিক নোটিশ বোর্ড
              </h3>
              <Link href="/dashboard/notices" className="text-xs text-emerald-400 flex items-center gap-1 hover:underline">
                সবগুলো দেখুন <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {notices.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4 text-center">এখনও কোনো অফিশিয়াল নোটিশ প্রকাশ করা হয়নি</p>
              ) : (
                notices.slice(0, 3).map((n) => (
                  <div key={n._id || n.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="flex justify-between items-center font-semibold text-slate-200 text-xs">
                      <span>{n.title}</span>
                      <span className="text-[10px] text-amber-400 font-mono uppercase bg-amber-950/50 px-2 py-0.5 rounded-md border border-amber-800/40">
                        {n.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">
                      {n.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/60">
            <Link
              href="/dashboard/voting"
              className="text-xs text-slate-300 hover:text-emerald-400 flex items-center justify-between p-2 rounded-xl bg-slate-950/50 hover:bg-slate-950 border border-slate-800 transition-all"
            >
              <span className="flex items-center gap-2">
                <Vote className="w-4 h-4 text-emerald-400" /> ক্লাব পোল ও মতামতে অংশগ্রহণ করুন ({polls.length})
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
