'use client';

import React from 'react';
import Link from 'next/link';
import { FileQuestion, Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-md w-full text-center space-y-6 shadow-2xl">
        <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
          <FileQuestion className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-100">৪০৪ - পেজটি পাওয়া যায়নি</h2>
          <p className="text-xs text-slate-400">
            আপনি যে পেজটি খুঁজছেন তা স্থানান্তরিত হয়েছে অথবা অস্তিত্বহীন।
          </p>
        </div>

        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/"
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
          >
            <Home className="w-4 h-4" /> হোমপেজে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
