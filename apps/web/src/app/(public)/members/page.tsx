'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, Droplet, MapPin, Phone, ArrowLeft, CheckCircle2, User } from 'lucide-react';
import { IMember, BloodGroup } from '@ramchandrapur/types';
import { apiUrl } from '@/lib/api';

export default function PublicMembersPage() {
  const [members, setMembers] = useState<IMember[]>([]);
  const [bloodFilter, setBloodFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  useEffect(() => {
    fetchMembers();
  }, [bloodFilter]);

  async function fetchMembers() {
    setLoading(true);
    try {
      let url = apiUrl('/members');
      if (bloodFilter) url += `?bloodGroup=${encodeURIComponent(bloodFilter)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setMembers(data.data);
      } else {
        setMembers([]);
      }
    } catch (e) {
      console.error(e);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  }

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

      <main className="max-w-6xl mx-auto py-16 px-6 space-y-10 w-full">
        <div className="text-center space-y-4">
          <span className="text-xs font-bold text-rose-400 uppercase tracking-widest bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-full">
            রক্তদাতা ও সদস্য ডিরেক্টরি (Live DB)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-100">
            জরুরি রক্তদাতা ও সদস্য ডিরেক্টরি
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm">
            প্রয়োজনে যেকোনো গ্রুপের রক্তদাতার সাথে সরাসরি যোগাযোগ করার জন্য ফিল্টার অপশন ব্যবহার করুন।
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-2 max-w-3xl mx-auto">
          <button
            onClick={() => setBloodFilter('')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              bloodFilter === ''
                ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            সকল সদস্য ও রক্তদাতা ({members.length})
          </button>
          {bloodGroups.map((bg) => (
            <button
              key={bg}
              onClick={() => setBloodFilter(bg)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 ${
                bloodFilter === bg
                  ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/20'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Droplet className="w-3 h-3 text-rose-400" /> {bg}
            </button>
          ))}
        </div>

        {/* Members Cards Grid */}
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
            সদস্য ডিরেক্টরি লোড হচ্ছে...
          </div>
        ) : members.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 p-12 text-center rounded-3xl space-y-2">
            <Users className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-slate-300 font-bold text-sm">এই গ্রুপের কোনো সদস্য বর্তমানে নিবন্ধিত নেই</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((m) => {
              const memId = ((m as any)._id || m.id)!;
              const photo = (m as any).photoUrl;
              const phoneNo = m.emergencyContact?.phone || (m.userId as any)?.phone || '01700-000000';
              const nameBn = m.fullNameBn || m.fullNameEn || 'সদস্য';

              return (
                <div key={memId} className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl flex flex-col justify-between hover:border-slate-700 transition-all">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                      {/* Avatar Photo */}
                      <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-500/30 flex items-center justify-center text-emerald-400 font-extrabold text-xl overflow-hidden shrink-0 shadow-md">
                        {photo ? (
                          <img src={photo} alt={nameBn} className="w-full h-full object-cover" />
                        ) : (
                          nameBn.substring(0, 2).toUpperCase()
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <h3 className="font-extrabold text-slate-100 text-base">{nameBn}</h3>
                        {m.fullNameEn && <p className="text-xs text-slate-400">{m.fullNameEn}</p>}
                        <span className="inline-block text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full font-bold">
                          ID: {m.membershipId}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-300 space-y-2 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
                      <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
                        <span className="text-slate-400">রক্তের গ্রুপ:</span>
                        <span className="font-bold text-rose-400 flex items-center gap-1">
                          <Droplet className="w-3.5 h-3.5 fill-rose-500" /> {m.bloodGroup}
                        </span>
                      </div>
                      {m.occupation && <p><span className="text-slate-500 font-semibold">পেশা:</span> {m.occupation}</p>}
                      <p className="flex items-center gap-1 text-slate-400 text-[11px]">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" /> {m.presentAddress || 'রামচন্দ্রপুর, পাবনা'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <a
                      href={`tel:${phoneNo}`}
                      className="w-full bg-slate-900 hover:bg-rose-600 hover:text-white border border-slate-800 text-rose-400 font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                    >
                      <Phone className="w-3.5 h-3.5" /> কল দিন: {phoneNo}
                    </a>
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
