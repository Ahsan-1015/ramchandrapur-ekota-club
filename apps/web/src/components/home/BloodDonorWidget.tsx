'use client';

import React, { useState, useEffect } from 'react';
import { Droplet, Search, Phone, MapPin, CheckCircle2, User, AlertCircle } from 'lucide-react';
import { IMember, BloodGroup } from '@ramchandrapur/types';
import { fetchApiJson, getCachedApiSnapshot } from '@/lib/api';

export function BloodDonorWidget() {
  const [selectedGroup, setSelectedGroup] = useState<string>('O+');
  const [allMembers, setAllMembers] = useState<IMember[]>([]);
  const [loading, setLoading] = useState(true);

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  useEffect(() => {
    const cached = getCachedApiSnapshot('/members');
    if (cached?.success && Array.isArray(cached.data)) {
      setAllMembers(cached.data);
      setLoading(false);
    }

    fetchApiJson('/members')
      .then((data) => {
        if (data?.success && Array.isArray(data.data)) {
          setAllMembers(data.data);
        }
      })
      .catch((err) => console.error('Blood donors search error', err))
      .finally(() => setLoading(false));
  }, []);

  const donors = allMembers.filter(
    (m) => m.isBloodDonor && m.bloodGroup === selectedGroup,
  );

  return (
    <section id="blood-donors" className="py-20 px-6 max-w-7xl mx-auto w-full space-y-10">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold tracking-widest uppercase">
          <Droplet className="w-3.5 h-3.5 fill-current" />
          <span>জরুরি রক্তদান ডিরেক্টরি (Live DB)</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-black text-slate-100">
          রক্তের গ্রুপ নির্বাচন করে দ্রুত রক্তদাতা খুঁজুন
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm">
          রামচন্দ্রপুর একতা ক্লাবের নিবন্ধিত স্বচ্ছাসেবী রক্তদাতাদের প্রোফাইল ছবি, স্থান ও সরাসরি যোগাযোগের ফোন নম্বর।
        </p>
      </div>

      {/* Blood Group Selectors */}
      <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
        {bloodGroups.map((group) => {
          const active = selectedGroup === group;
          return (
            <button
              key={group}
              onClick={() => setSelectedGroup(group)}
              className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all duration-300 flex items-center gap-1.5 shadow-md ${
                active
                  ? 'bg-rose-600 text-white shadow-rose-600/30 scale-105 border border-rose-500'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Droplet className={`w-3.5 h-3.5 ${active ? 'fill-current' : 'text-rose-400'}`} />
              <span>{group}</span>
            </button>
          );
        })}
      </div>

      {/* Results Display */}
      <div className="bg-slate-900/60 border border-slate-800/90 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            গ্রুপ: <span className="text-rose-400 text-sm font-extrabold">{selectedGroup}</span> নিবন্ধিত রক্তদাতা
          </span>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1 rounded-full font-bold">
            {donors.length} জন পাওয়া গেছে
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center gap-3">
            <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
            ডাটাবেসে অনুসন্ধান করা হচ্ছে...
          </div>
        ) : donors.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-slate-300 text-sm font-bold">এই গ্রুপের রক্তদাতা বর্তমানে নিবন্ধিত নেই</p>
            <p className="text-slate-500 text-xs">জরুরি প্রয়োজনে আমাদের হেল্পলাইনে সরাসরি যোগাযোগ করুন</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {donors.map((donor) => {
              const phoneNo = donor.emergencyContact?.phone || (donor.userId as any)?.phone || '01700-000000';
              const photo = (donor as any).photoUrl;
              const nameBn = donor.fullNameBn || donor.fullNameEn || 'সদস্য';

              return (
                <div
                  key={(donor as any)._id || donor.id}
                  className="bg-slate-950/80 border border-slate-800/90 p-5 rounded-3xl space-y-4 shadow-lg hover:border-slate-700 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3.5">
                      {/* Member Profile Image */}
                      <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border-2 border-rose-500/30 flex items-center justify-center text-rose-400 font-extrabold text-lg overflow-hidden shrink-0 shadow-md">
                        {photo ? (
                          <img src={photo} alt={nameBn} className="w-full h-full object-cover" />
                        ) : (
                          nameBn.substring(0, 2).toUpperCase()
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <h4 className="font-extrabold text-slate-100 text-sm leading-tight">{nameBn}</h4>
                        {donor.fullNameEn && <p className="text-[11px] text-slate-400">{donor.fullNameEn}</p>}
                        <span className="inline-block text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full font-semibold">
                          ID: {donor.membershipId}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs text-slate-300 bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80">
                      <p className="flex items-center gap-1.5 text-[11px] text-slate-300">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{donor.presentAddress || 'রামচন্দ্রপুর, চাটমোহর, পাবনা'}</span>
                      </p>
                      {donor.occupation && (
                        <p className="text-[11px] text-slate-400 pl-5">পেশা: {donor.occupation}</p>
                      )}
                    </div>
                  </div>

                  <a
                    href={`tel:${phoneNo}`}
                    className="w-full bg-slate-900 hover:bg-rose-600 hover:text-white border border-slate-800 text-rose-400 font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                  >
                    <Phone className="w-3.5 h-3.5" /> কল দিন: {phoneNo}
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
