'use client';

import React, { useEffect, useState } from 'react';
import { Wallet, TrendingUp, TrendingDown, DollarSign, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { IFinanceTransaction } from '@ramchandrapur/types';
import { fetchApiJson, getCachedApiSnapshot } from '@/lib/api';

export function DonationSection() {
  const [summary, setSummary] = useState<{ totalIncome: number; totalExpense: number; balance: number } | null>(null);
  const [recentTxns, setRecentTxns] = useState<IFinanceTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cachedSum = getCachedApiSnapshot('/finance/summary');
    const cachedTxn = getCachedApiSnapshot('/finance/transactions');
    if (cachedSum?.success) setSummary(cachedSum.data);
    if (cachedTxn?.success && Array.isArray(cachedTxn.data)) setRecentTxns(cachedTxn.data.slice(0, 5));
    if (cachedSum?.success || cachedTxn?.success) setLoading(false);

    async function loadFinance() {
      try {
        const [sumData, txnData] = await Promise.all([
          fetchApiJson('/finance/summary').catch(() => null),
          fetchApiJson('/finance/transactions').catch(() => null),
        ]);

        if (sumData?.success) setSummary(sumData.data);
        if (txnData?.success && Array.isArray(txnData.data)) setRecentTxns(txnData.data.slice(0, 5));
      } catch (err) {
        console.error('Failed to load finance section data', err);
      } finally {
        setLoading(false);
      }
    }
    loadFinance();
  }, []);

  return (
    <section id="transparency" className="py-20 px-6 bg-slate-900/30 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full inline-block">
            ১০০% ডিজিটাল আর্থিক স্বচ্ছতা
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-100">ডিজিটাল রসিদ ও লাইভ ফান্ড লেজার</h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm">
            রামচন্দ্রপুর একতা ক্লাব প্রতিটি চাঁদা, অনুদান এবং খরচের হিসাব রিয়েল-টাইমে সর্বসাধারণের দেখার জন্য উন্মুক্ত রাখে।
          </p>
        </div>

        {/* 3 Overview Metric Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 p-8 rounded-3xl space-y-3 shadow-xl">
            <div className="flex justify-between items-center text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              <span>মোট তহবিল আয় (Income)</span>
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="text-3xl md:text-4xl font-bold text-slate-100">
              {summary ? `৳ ${summary.totalIncome.toLocaleString()}` : '৳ 0'}
            </div>
            <p className="text-xs text-slate-400 font-medium">মাসিক চাঁদা, অনুদান ও স্পন্সর ফান্ড</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-8 rounded-3xl space-y-3 shadow-xl">
            <div className="flex justify-between items-center text-xs font-semibold text-rose-400 uppercase tracking-wider">
              <span>মোট ব্যয় (Expense)</span>
              <TrendingDown className="w-4 h-4" />
            </div>
            <div className="text-3xl md:text-4xl font-bold text-slate-100">
              {summary ? `৳ ${summary.totalExpense.toLocaleString()}` : '৳ 0'}
            </div>
            <p className="text-xs text-slate-400 font-medium">স্বাস্থ্য ক্যাম্প ও সামাজিক সেবা খরচ</p>
          </div>

          <div className="bg-slate-900/90 border border-emerald-500/30 bg-emerald-950/10 p-8 rounded-3xl space-y-3 shadow-xl">
            <div className="flex justify-between items-center text-xs font-semibold text-cyan-400 uppercase tracking-wider">
              <span>বর্তমান তহবিল (Current Fund)</span>
              <DollarSign className="w-4 h-4" />
            </div>
            <div className="text-3xl md:text-4xl font-bold text-emerald-400">
              {summary ? `৳ ${summary.balance.toLocaleString()}` : '৳ 0'}
            </div>
            <p className="text-xs text-slate-300 font-medium">ব্যাংক ও ডিজিটাল ওয়ালেট ব্যালেন্স</p>
          </div>
        </div>

        {/* Live Transaction Ledger Table Preview */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 md:p-8 rounded-3xl space-y-6 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="font-bold text-sm text-slate-100">সর্বশেষ ভাউচার ও রসিদ রেজিস্টার (Live DB)</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2.5 py-1 rounded-full font-bold">
              ১০০% ভেরিফায়েড
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-xs">লেজার তথ্য লোড হচ্ছে...</div>
          ) : recentTxns.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-6">এখনও কোনো ভাউচার ভেরিফাইড হয়নি</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">ধরন</th>
                    <th className="py-3 px-4">ভাউচার নাম</th>
                    <th className="py-3 px-4">ক্যাটাগরি</th>
                    <th className="py-3 px-4">পেমেন্ট মেথড</th>
                    <th className="py-3 px-4 text-right">পরিমাণ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {recentTxns.map((t) => {
                    const tid = ((t as any)._id || t.id)!;
                    return (
                      <tr key={tid} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              t.type === 'INCOME'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {t.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-100">{t.title}</td>
                        <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">{t.category}</td>
                        <td className="py-3 px-4 text-slate-400">{t.paymentMethod}</td>
                        <td className={`py-3 px-4 font-bold text-right ${t.type === 'INCOME' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {t.type === 'INCOME' ? '+' : '-'} ৳ {Number(t.amount || 0).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
