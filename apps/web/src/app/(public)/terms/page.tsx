import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'শর্তাবলী (Terms of Use) | রামচন্দ্রপুর একতা ক্লাব',
  description:
    'রামচন্দ্রপুর একতা ক্লাব ডিজিটাল প্ল্যাটফর্ম ব্যবহারের নিয়মাবলী ও শর্তাবলী।',
};

export default function TermsPage() {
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

      <main className="max-w-4xl mx-auto py-14 px-6 space-y-8">
        <div className="space-y-3 border-b border-slate-800 pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-widest bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full">
            <FileText className="w-3.5 h-3.5" />
            <span>Terms of Use</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-100">
            ব্যবহারের শর্তাবলী (Terms of Use)
          </h1>
          <p className="text-xs text-slate-400">
            রামচন্দ্রপুর একতা ক্লাব · চাটমোহর, পাবনা, বাংলাদেশ
          </p>
        </div>

        <section className="space-y-6 text-sm text-slate-300 leading-relaxed">
          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
            <h2 className="text-lg font-bold text-slate-100">১. সদস্যপদ ও সঠিক তথ্য</h2>
            <p>
              সদস্যপদের জন্য আবেদন করার সময় সঠিক এবং যাচাইযোগ্য তথ্য প্রদান করতে হবে। ভুয়া বা বিভ্রান্তিকর তথ্য প্রদান করলে কার্যনির্বাহী কমিটি আবেদন বাতিল বা সদস্যপদ স্থগিত করার অধিকার সংরক্ষণ করে।
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
            <h2 className="text-lg font-bold text-slate-100">২. রক্তদাতা ডিরেক্টরির ব্যবহার</h2>
            <p>
              প্ল্যাটফর্মে প্রদর্শিত স্বেচ্ছাসেবী রক্তদাতাদের যোগাযোগ নম্বর শুধুমাত্র জরুরি মানবিক ও চিকিৎসা প্রয়োজনে ব্যবহার করা যাবে। কোনো প্রকার স্প্যাম, বাণিজ্যিক প্রচারণা বা হয়রানিমূলক যোগাযোগ সম্পূর্ণ নিষিদ্ধ।
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
            <h2 className="text-lg font-bold text-slate-100">৩. অ্যাকাউন্ট নিরাপত্তা</h2>
            <p>
              প্রত্যেক সদস্য নিজের লগইন পাসওয়ার্ড গোপন রাখার জন্য দায়ী থাকবেন। অননুমোদিত প্রবেশ বা সন্দেহজনক কার্যকলাপ নজরে এলে অবিলম্বে ক্লাব অ্যাডমিনকে জানান।
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
            <h2 className="text-lg font-bold text-slate-100">৪. গোপনীয়তা নীতি</h2>
            <p>
              এই প্ল্যাটফর্ম ব্যবহারের ক্ষেত্রে আমাদের{' '}
              <Link href="/privacy" className="text-emerald-400 hover:underline">
                গোপনীয়তা নীতি
              </Link>{' '}
              প্রযোজ্য হবে।
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
