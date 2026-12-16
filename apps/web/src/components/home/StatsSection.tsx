'use client';

import React, { useEffect, useState } from 'react';
import { Users, Droplet, Wallet, Calendar } from 'lucide-react';
import { fetchApiJson, getCachedApiSnapshot } from '@/lib/api';

export function StatsSection() {
  const [stats, setStats] = useState({
    membersCount: 0,
    donorsCount: 0,
    fundBalance: 0,
    eventsCount: 0,
    loading: true,
  });

  useEffect(() => {
    const cachedMem = getCachedApiSnapshot('/members');
    const cachedFin = getCachedApiSnapshot('/finance/summary');
    const cachedEvt = getCachedApiSnapshot('/events');
    if (cachedMem?.success || cachedFin?.success || cachedEvt?.success) {
      setStats({
        membersCount: Array.isArray(cachedMem?.data) ? cachedMem.data.length : 0,
        donorsCount: Array.isArray(cachedMem?.data)
          ? cachedMem.data.filter((m: any) => m.isBloodDonor).length
          : 0,
        fundBalance: cachedFin?.data?.balance || 0,
        eventsCount: Array.isArray(cachedEvt?.data) ? cachedEvt.data.length : 0,
        loading: false,
      });
    }

    async function loadStats() {
      try {
        const [memData, finData, evtData] = await Promise.all([
          fetchApiJson('/members').catch(() => null),
          fetchApiJson('/finance/summary').catch(() => null),
          fetchApiJson('/events').catch(() => null),
        ]);

        let membersCount = 0;
        let donorsCount = 0;
        let fundBalance = 0;
        let eventsCount = 0;

        if (memData?.success && Array.isArray(memData.data)) {
          membersCount = memData.data.length;
          donorsCount = memData.data.filter((m: any) => m.isBloodDonor).length;
        }
        if (finData?.success && finData.data) {
          fundBalance = finData.data.balance || 0;
        }
        if (evtData?.success && Array.isArray(evtData.data)) {
          eventsCount = evtData.data.length;
        }

        setStats({
          membersCount,
          donorsCount,
          fundBalance,
          eventsCount,
          loading: false,
        });
      } catch (err) {
        console.error('Failed to fetch home stats', err);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    }
    loadStats();
  }, []);

  const items = [
    {
      value: stats.loading ? '...' : `${stats.membersCount} জন`,
      label: 'নিবন্ধিত সদস্য',
      sub: 'ডাটাবেস রেকর্ডেড',
      icon: Users,
    },
    {
      value: stats.loading ? '...' : `${stats.donorsCount} জন`,
      label: 'স্বচ্ছাসেবী রক্তদাতা',
      sub: 'জরুরি সেবা প্রস্তুত',
      icon: Droplet,
    },
    {
      value: stats.loading ? '...' : `৳ ${stats.fundBalance.toLocaleString()}`,
      label: 'স্বচ্ছ ক্লাব ফান্ড',
      sub: 'উন্মুক্ত রসিদ লেজার',
      icon: Wallet,
    },
    {
      value: stats.loading ? '...' : `${stats.eventsCount} টি`,
      label: 'সামাজিক ইভেন্ট',
      sub: 'ক্রীড়া ও ক্যাম্প',
      icon: Calendar,
    },
  ];

  return (
    <section className="border-y border-slate-800 bg-slate-900/40 py-12">
      <div className="site-wrap grid grid-cols-2 lg:grid-cols-4">
        {items.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div
              key={idx}
              className="border-b border-slate-800 px-4 py-5 first:pl-0 even:border-l lg:border-b-0 lg:border-l lg:px-7 lg:first:border-l-0"
            >
              <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400"><Icon className="h-3.5 w-3.5 text-emerald-400" /> বর্তমান রেকর্ড</div>
              <div>
                <p className="mt-3 text-3xl font-medium tracking-tight text-slate-100 tabular-nums">{s.value}</p>
                <p className="mt-1 text-sm font-medium text-slate-200">{s.label}</p>
                <p className="mt-1 text-xs text-slate-400">{s.sub}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
