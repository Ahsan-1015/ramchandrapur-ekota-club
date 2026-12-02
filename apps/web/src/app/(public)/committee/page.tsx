'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, ArrowLeft, Mail, Phone, Droplet } from 'lucide-react';
import { IMember, Role } from '@ramchandrapur/types';
import { apiUrl } from '@/lib/api';

const COMMITTEE_ROLES: Role[] = [
  'PRESIDENT',
  'SECRETARY',
  'TREASURER',
  'COMMITTEE_MEMBER',
  'SUPER_ADMIN',
];

const ROLE_LABELS: Record<string, string> = {
  PRESIDENT: 'সভাপতি (President)',
  SECRETARY: 'সাধারণ সম্পাদক (General Secretary)',
  TREASURER: 'কোষাধ্যক্ষ (Treasurer)',
  COMMITTEE_MEMBER: 'কার্যনির্বাহী সদস্য (Committee Member)',
  SUPER_ADMIN: 'সুপার অ্যাডমিন ও টেক লিড (Super Admin)',
};

const ROLE_ORDER: Record<string, number> = {
  PRESIDENT: 1,
  SECRETARY: 2,
  TREASURER: 3,
  COMMITTEE_MEMBER: 4,
  SUPER_ADMIN: 5,
};

export default function CommitteePage() {
  const [committeeMembers, setCommitteeMembers] = useState<IMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(apiUrl('/members'))
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          const filtered = data.data
            .filter((m: any) => COMMITTEE_ROLES.includes(m.userId?.role))
            .sort(
              (a: any, b: any) =>
                (ROLE_ORDER[a.userId?.role] ?? 99) - (ROLE_ORDER[b.userId?.role] ?? 99),
            );
          setCommitteeMembers(filtered);
        }
      })
      .catch((err) => console.error('Failed to load committee members:', err))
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

      <main className="max-w-6xl mx-auto py-16 px-6 space-y-12 w-full">
        <div className="text-center space-y-4">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
            কার্যনির্বাহী কমিটি (Live DB)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-100">
            রামচন্দ্রপুর একতা ক্লাব নির্বাহী পরিষদ (২০২৬-২০২৭)
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm">
            ক্লাবের সার্বিক পরিচালনা, সিদ্ধান্ত গ্রহণ এবং উন্নয়নমূলক কাজ বাস্তবায়নে নিয়োজিত সদস্যবৃন্দ।
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            কার্যনির্বাহী পরিষদ ডাটাবেস থেকে লোড হচ্ছে...
          </div>
        ) : committeeMembers.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 p-12 text-center rounded-3xl space-y-2">
            <Users className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-slate-300 font-bold text-sm">কোনো কার্যনির্বাহী সদস্য নির্ধারিত হয়নি</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {committeeMembers.map((m: any) => {
              const id = m._id || m.id || m.membershipId;
              const nameBn = m.fullNameBn || m.fullNameEn || 'সদস্য';
              const role = m.userId?.role || 'COMMITTEE_MEMBER';
              const phone = m.userId?.phone || m.emergencyContact?.phone || 'N/A';
              const email = m.userId?.email || 'N/A';
              const initials = (m.fullNameEn || nameBn)
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((p: string) => p[0]?.toUpperCase() || '')
                .join('');

              return (
                <div
                  key={id}
                  className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-4 text-center shadow-xl hover:border-emerald-500/40 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="w-20 h-20 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-2xl mx-auto overflow-hidden">
                      {m.photoUrl ? (
                        <img src={m.photoUrl} alt={nameBn} className="w-full h-full object-cover" />
                      ) : (
                        initials || 'EC'
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-100 text-sm">{nameBn}</h3>
                      {m.fullNameEn && <p className="text-[11px] text-slate-400 mt-0.5">{m.fullNameEn}</p>}
                      <span className="text-xs text-emerald-400 font-semibold block mt-1.5">
                        {ROLE_LABELS[role] || role}
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-800 space-y-1.5 text-xs text-slate-400">
                    <p className="flex items-center justify-center gap-1.5">
                      <Phone className="w-3 h-3 text-slate-500" /> {phone}
                    </p>
                    <p className="flex items-center justify-center gap-1.5 truncate">
                      <Mail className="w-3 h-3 text-slate-500 shrink-0" /> <span className="truncate">{email}</span>
                    </p>
                    {m.bloodGroup && (
                      <p className="flex items-center justify-center gap-1 text-rose-400 font-semibold">
                        <Droplet className="w-3 h-3 fill-rose-500" /> {m.bloodGroup}
                      </p>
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
