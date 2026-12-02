'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Droplet, HeartHandshake, QrCode, ShieldCheck } from 'lucide-react';
import { apiUrl } from '@/lib/api';

export function HeroSection() {
  const [heroProfile, setHeroProfile] = useState<any>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const email = localStorage.getItem('user_email');
        if (email) {
          const response = await fetch(apiUrl(`/members/profile/me?email=${encodeURIComponent(email)}`));
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data) {
              setHeroProfile(data.data);
              return;
            }
          }
        }

        const listRes = await fetch(apiUrl('/members'));
        if (listRes.ok) {
          const listData = await listRes.json();
          if (listData.success && Array.isArray(listData.data) && listData.data.length > 0) {
            const featured =
              listData.data.find((m: any) => m.userId?.role === 'PRESIDENT') ||
              listData.data.find((m: any) => m.userId?.role === 'SUPER_ADMIN') ||
              listData.data[0];
            setHeroProfile(featured);
          }
        }
      } catch (err) {
        console.error('Failed to load hero member record:', err);
      }
    };
    loadProfile();
  }, []);

  const name = heroProfile?.fullNameBn || heroProfile?.fullNameEn || 'ক্লাব সদস্য';
  const membershipId = heroProfile?.membershipId || 'REC—MEMBER';
  const bloodGroup = heroProfile?.bloodGroup || 'O+';

  return (
    <section className="site-wrap grid min-h-[calc(100vh-80px)] items-center gap-12 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
      <div className="max-w-2xl">
        <p className="eyebrow">রামচন্দ্রপুর · চাটমোহর · পাবনা</p>
        <h1 className="mt-6 text-5xl font-medium leading-[1.05] tracking-[-.045em] text-slate-100 sm:text-6xl lg:text-7xl">
          মানুষের পাশে থাকা, <span className="text-emerald-400">নথিতে রাখা</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
          রামচন্দ্রপুর একতা ক্লাবের সদস্যসেবা, জরুরি রক্তদান, অনুষ্ঠান এবং তহবিলের একটি খোলা ডিজিটাল রেকর্ড।
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/#blood-donors" className="control inline-flex h-12 items-center gap-2 bg-emerald-500 px-5 text-sm font-semibold text-slate-950 hover:bg-emerald-600">
            <Droplet className="h-4 w-4" /> রক্তদাতা খুঁজুন
          </Link>
          <Link href="/register" className="control inline-flex h-12 items-center gap-2 border border-slate-700 bg-slate-900 px-5 text-sm font-medium text-slate-100 hover:bg-slate-800">
            সদস্য হওয়ার আবেদন <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-800 pt-5 text-sm text-slate-400">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-400" /> যাচাইকৃত ডিজিটাল রেকর্ড</span>
          <span className="flex items-center gap-2"><HeartHandshake className="h-4 w-4 text-emerald-400" /> সমাজসেবা ও যুবকল্যাণ</span>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-lg">
        <div className="quiet-card overflow-hidden p-2">
          <div className="relative overflow-hidden rounded-[10px] border border-slate-800 bg-[#202b25] px-6 pb-7 pt-6 sm:px-8">
            <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-emerald-500 text-slate-950"><HeartHandshake className="h-6 w-6" /></div>
                <div><p className="text-sm font-semibold text-slate-100">রামচন্দ্রপুর একতা ক্লাব</p><p className="font-mono text-[10px] text-emerald-400">MEMBERSHIP RECORD</p></div>
              </div>
              <span className="font-mono text-[10px] text-slate-400">EST. 2026</span>
            </div>
            <div className="mt-12 grid grid-cols-[1fr_auto] items-end gap-5">
              <div>
                <p className="font-mono text-[11px] text-slate-400">MEMBER</p>
                <p className="mt-1 text-2xl font-medium tracking-tight text-slate-100">{name}</p>
                <div className="mt-6 grid grid-cols-2 gap-5 text-xs">
                  <div><p className="font-mono text-[10px] text-slate-400">MEMBERSHIP NO.</p><p className="mt-1 font-mono text-slate-200">{membershipId}</p></div>
                  <div><p className="font-mono text-[10px] text-slate-400">BLOOD GROUP</p><p className="mt-1 font-mono text-rose-400">{bloodGroup}</p></div>
                </div>
              </div>
              <div className="grid h-20 w-20 grid-cols-5 gap-1 rounded-md bg-slate-100 p-2 text-slate-950" aria-label="Member QR code"><QrCode className="col-span-5 row-span-5 h-full w-full" /></div>
            </div>
          </div>
        </div>
        <p className="mt-3 text-right font-mono text-[10px] text-slate-500">একটি পরিচয়, একটি সেবার নেটওয়ার্ক</p>
      </div>
    </section>
  );
}
