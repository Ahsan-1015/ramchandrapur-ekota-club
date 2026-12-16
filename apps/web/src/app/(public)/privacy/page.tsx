import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'গোপনীয়তা নীতি (Privacy Policy) | রামচন্দ্রপুর একতা ক্লাব',
  description:
    'রামচন্দ্রপুর একতা ক্লাব ডিজিটাল প্ল্যাটফর্মের সদস্যদের ব্যক্তিগত তথ্য সংগ্রহ, সংরক্ষণ ও সুরক্ষা নীতিমালা।',
};

export default function PrivacyPolicyPage() {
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
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacy Policy</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-100">
            গোপনীয়তা নীতি (Privacy Policy)
          </h1>
          <p className="text-xs text-slate-400">
            কার্যকর তারিখ: ২০২৬ · রামচন্দ্রপুর একতা ক্লাব, চাটমোহর, পাবনা, বাংলাদেশ
          </p>
        </div>

        <section className="space-y-6 text-sm text-slate-300 leading-relaxed">
          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
            <h2 className="text-lg font-bold text-slate-100">১. আমরা কোন তথ্য সংগ্রহ করি</h2>
            <p>
              রামচন্দ্রপুর একতা ক্লাবের সদস্যপদ আবেদন, সদস্য ড্যাশবোর্ড এবং স্বেচ্ছাসেবী রক্তদাতা ডিরেক্টরি পরিচালনার জন্য আমরা কেবল প্রয়োজনীয় তথ্য সংগ্রহ করি:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li>নাম, ইমেইল, মোবাইল নম্বর, পেশা ও ঠিকানা (সদস্য নিবন্ধন ও যোগাযোগের জন্য)।</li>
              <li>রক্তের গ্রুপ ও রক্তদানে সম্মতি (জরুরি রক্তদাতা অনুসন্ধানের জন্য)।</li>
              <li>জাতীয় পরিচয়পত্র / জন্মসনদ নম্বর (শুধুমাত্র ক্লাব কমিটির মাধ্যমে সদস্যের পরিচয় যাচাইয়ের জন্য; এটি সাধারণ পাবলিক পেজে প্রদর্শিত হয় না)।</li>
              <li>পাসওয়ার্ড (এনক্রিপ্টেড/হ্যাশড অবস্থায় সংরক্ষিত হয়, কখনোই প্লেইনটেক্সটে সংরক্ষণ করা হয় না)।</li>
            </ul>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
            <h2 className="text-lg font-bold text-slate-100">২. তথ্যের ব্যবহার ও সুরক্ষা</h2>
            <p>
              সংগৃহীত তথ্য শুধুমাত্র ক্লাবের প্রশাসনিক কার্যক্রম, ইভেন্ট উপস্থিতি, জরুরি রক্তদান সহায়তা এবং সদস্য সেবার কাজে ব্যবহৃত হয়। আমরা কোনো তৃতীয় পক্ষের কাছে সদস্যদের ব্যক্তিগত তথ্য বিক্রি, ভাড়া বা বাণিজ্যিকভাবে শেয়ার করি না।
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
            <h2 className="text-lg font-bold text-slate-100">৩. কুকি ও সেশন ব্যবস্থাপনা</h2>
            <p>
              সদস্য পোর্টালে নিরাপদে লগইন অবস্থা বজায় রাখার জন্য প্রয়োজনীয় সেশন কুকি এবং লোকাল স্টোরেজ ব্যবহার করা হয়। এটি কোনো বিজ্ঞাপন বা ট্র্যাকিংয়ের উদ্দেশ্যে ব্যবহৃত হয় না।
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
            <h2 className="text-lg font-bold text-slate-100">৪. আপনার অধিকার ও যোগাযোগ</h2>
            <p>
              আপনি যেকোনো সময় ড্যাশবোর্ড সেটিংস থেকে আপনার তথ্য হালনাগাদ করতে পারবেন অথবা অ্যাকাউন্ট ও তথ্য অপসারণের জন্য ক্লাবের কার্যনির্বাহী কমিটির সাথে{' '}
              <Link href="/contact" className="text-emerald-400 hover:underline">
                যোগাযোগ পেজের
              </Link>{' '}
              মাধ্যমে অনুরোধ জানাতে পারবেন।
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
