'use client';

import React, { useEffect, useState } from 'react';
import { apiUrl } from '@/lib/api';

interface PresidentMember {
  fullNameBn?: string;
  fullNameEn?: string;
  photoUrl?: string;
  occupation?: string;
  userId?: {
    role?: string;
  };
}

export function PresidentMessage() {
  const [president, setPresident] = useState<PresidentMember | null>(null);

  useEffect(() => {
    fetch(apiUrl('/members'))
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          const found =
            data.data.find((m: PresidentMember) => m.userId?.role === 'PRESIDENT') ||
            data.data.find((m: PresidentMember) => m.userId?.role === 'SUPER_ADMIN') ||
            data.data[0];
          setPresident(found);
        }
      })
      .catch((err) => console.error('Failed to load president info:', err));
  }, []);

  const displayName = president?.fullNameBn || president?.fullNameEn || 'ক্লাব সভাপতি';
  const initialsSource = president?.fullNameEn || president?.fullNameBn || 'REC';
  const initials = initialsSource
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'RE';
  const roleLabel =
    president?.userId?.role === 'SUPER_ADMIN'
      ? 'প্রতিষ্ঠাতা ও অ্যাডমিন, রামচন্দ্রপুর একতা ক্লাব'
      : 'সভাপতি, রামচন্দ্রপুর একতা ক্লাব';

  return (
    <section className="site-wrap py-20">
      <div className="grid border-y border-slate-800 py-10 md:grid-cols-[160px_1fr] md:gap-10">
        <div className="mb-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-[12px] border border-slate-700 bg-slate-900 text-2xl font-medium text-emerald-400 md:mb-0 md:h-32 md:w-32">
          {president?.photoUrl ? (
            <img src={president.photoUrl} alt={displayName} className="h-full w-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div>
          <p className="eyebrow">সভাপতির বক্তব্য</p>
          <blockquote className="mt-4 max-w-3xl text-xl font-medium leading-9 tracking-tight text-slate-200 md:text-2xl">
            রামচন্দ্রপুর একতা ক্লাব শুধু একটি সংগঠন নয়, এটি আমাদের গ্রামের প্রতিটি মানুষের আবেগ ও বিশ্বাসের প্রতীক। তরুণ সমাজকে সুস্থ ধারার ক্রীড়া ও সমাজসেবায় উদ্বুদ্ধ করতে এবং প্রতিটি আদান-প্রদান স্বচ্ছ রাখতে আমরা প্রতিজ্ঞাবদ্ধ।
          </blockquote>
          <div className="mt-6">
            <h4 className="font-medium text-slate-100">{displayName}</h4>
            <p className="mt-1 text-sm text-emerald-400">{roleLabel}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
