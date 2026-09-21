'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Droplet, 
  TrendingUp, 
  ArrowRight, 
  HeartHandshake, 
  Sparkles, 
  QrCode, 
  UserCheck, 
  Activity,
  ChevronRight,
  Award,
  User
} from 'lucide-react';

export function HeroSection() {
  const [heroProfile, setHeroProfile] = useState<any>(null);

  useEffect(() => {
    async function loadHeroProfile() {
      try {
        const email = typeof window !== 'undefined' ? localStorage.getItem('user_email') : null;
        let url = 'http://localhost:5000/api/v1/members';
        if (email) {
          url = `http://localhost:5000/api/v1/members/profile/me?email=${encodeURIComponent(email)}`;
        }
        const res = await fetch(url).catch(() => null);
        if (res && res.ok) {
          const data = await res.json();
          if (data.success && data.data) {
            if (Array.isArray(data.data)) {
              setHeroProfile(data.data[0]);
            } else {
              setHeroProfile(data.data);
            }
          }
        }
      } catch (err) {
        console.error('Hero profile fetch error', err);
      }
    }
    loadHeroProfile();
  }, []);

  const userName = heroProfile?.fullNameBn || heroProfile?.fullNameEn || 'আহসান হাবীব';
  const userEmail = heroProfile?.userId?.email || 'aaaa.ahshanhabib@gmail.com';
  const membershipId = heroProfile?.membershipId || 'REC-2026-0001';
  const bloodGroup = heroProfile?.bloodGroup || 'O+';
  const photoUrl = heroProfile?.photoUrl || '';

  return (
    <section className="relative pt-12 pb-20 md:pt-16 md:pb-28 px-4 sm:px-6 overflow-hidden flex items-center justify-center">
      {/* Background Mesh Gradient Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-emerald-600/25 via-teal-500/15 to-cyan-500/15 blur-[140px] rounded-full -z-10 pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-rose-600/10 blur-[130px] rounded-full -z-10 pointer-events-none" />

      {/* Background Grid Texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Headline, Subtitle, & CTAs */}
        <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
          {/* Live Status Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 border border-emerald-500/30 text-emerald-400 text-xs font-bold tracking-wide uppercase shadow-xl backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>অফিশিয়াল ডিজিটাল ক্লাব পোর্টালে স্বাগতম</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-slate-100 tracking-tight leading-[1.12]">
            একতা, মানবিক সেবা ও যুবকল্যাণে <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              রামচন্দ্রপুর একতা ক্লাব
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
            জরুরি রক্তের প্রয়োজনে তাৎক্ষণিক রক্তদাতা সন্ধান, ১০০% ডিজিটাল আর্থিক স্বচ্ছতা, সামাজিক ইভেন্ট ম্যানেজমেন্ট এবং মেম্বারশিপ ডিজিটাল আইডি সেবা।
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap justify-center lg:justify-start items-center gap-4 pt-2">
            <Link
              href="/register"
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold px-7 py-4 rounded-2xl shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all flex items-center gap-2 text-sm"
            >
              সদস্য পোর্টালে যুক্ত হন <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/#blood-donors"
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-7 py-4 rounded-2xl shadow-xl shadow-rose-600/25 hover:-translate-y-0.5 transition-all flex items-center gap-2 text-sm"
            >
              <Droplet className="w-4.5 h-4.5 fill-current text-white" /> জরুরি রক্তদাতা খুঁজুন
            </Link>

            <Link
              href="/#transparency"
              className="bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 font-semibold px-6 py-4 rounded-2xl hover:-translate-y-0.5 transition-all flex items-center gap-2 text-sm backdrop-blur-md"
            >
              <TrendingUp className="w-4.5 h-4.5 text-cyan-400" /> আর্থিক লেজার
            </Link>
          </div>

          {/* Feature Highlights Mini Bar */}
          <div className="pt-4 border-t border-slate-800/80 flex flex-wrap justify-center lg:justify-start items-center gap-6 text-xs text-slate-400 font-semibold">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>১০০% ডিজিটাল ভাউচার</span>
            </div>
            <div className="flex items-center gap-2">
              <Droplet className="w-4 h-4 text-rose-400" />
              <span>২৪/৭ রক্তদান সহায়তা</span>
            </div>
            <div className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-cyan-400" />
              <span>স্মার্ট QR কার্ড</span>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Live Member Card Showcase */}
        <div className="lg:col-span-5 relative flex justify-center">
          <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl backdrop-blur-xl relative z-10 hover:border-slate-700 transition-all group">
            {/* Top Card Badge */}
            <div className="flex justify-between items-center border-b border-slate-800/80 pb-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-extrabold text-xs text-slate-100 block">ডিজিটাল মেম্বারশিপ কার্ড</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold block">VERIFIED MEMBER</span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-800/50 px-3 py-1 rounded-full font-bold">
                {membershipId}
              </span>
            </div>

            {/* Profile Avatar & Info */}
            <div className="flex items-center space-x-4 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black text-xl overflow-hidden shrink-0 shadow-lg border border-emerald-400/30">
                {photoUrl ? (
                  <img src={photoUrl} alt={userName} className="w-full h-full object-cover" />
                ) : (
                  userName.substring(0, 2).toUpperCase()
                )}
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-slate-100 text-sm">{userName}</h4>
                <p className="text-[11px] text-emerald-400 font-semibold">{userEmail}</p>
                <div className="inline-flex items-center gap-1 text-[10px] text-rose-400 bg-rose-950/50 px-2 py-0.5 rounded-md border border-rose-900/40 font-bold">
                  <Droplet className="w-3 h-3 fill-current" /> রক্তে গ্রুপ: {bloodGroup} (স্বচ্ছাসেবী রক্তদাতা)
                </div>
              </div>
            </div>

            {/* Quick Stats Ticker Box */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">বর্তমান ফান্ড ব্যালেন্স</span>
                <span className="text-sm font-black text-emerald-400 block font-mono">৳ ৪৬,৫০০</span>
              </div>
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">উপস্থিতি QR টোকেন</span>
                <span className="text-xs font-mono text-cyan-400 font-bold block flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5" /> {membershipId}
                </span>
              </div>
            </div>

            {/* Bottom Callout */}
            <div className="pt-2">
              <Link
                href="/login"
                className="w-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all"
              >
                <UserCheck className="w-4 h-4 text-emerald-400" /> সদস্য পোর্টালে লগইন করুন <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Floating Badges */}
          <div className="absolute -top-4 -right-2 sm:-right-4 bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl shadow-xl z-20 flex items-center gap-2 text-xs font-bold text-slate-200 animate-bounce duration-1000">
            <Award className="w-4 h-4 text-amber-400" />
            <span>১০০% মেম্বারশিপ স্বচ্ছতা</span>
          </div>

          <div className="absolute -bottom-4 -left-2 sm:-left-4 bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl shadow-xl z-20 flex items-center gap-2 text-xs font-bold text-slate-200">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>লাইভ ডাটাবেস নেটওয়ার্ক</span>
          </div>
        </div>
      </div>
    </section>
  );
}
