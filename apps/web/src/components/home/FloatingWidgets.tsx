'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Droplet, ArrowUp } from 'lucide-react';

export function FloatingWidgets() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(progress);

      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 h-1 bg-slate-900 z-50 pointer-events-none">
        <div
          className="h-full bg-emerald-500 transition-[width] duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="fixed bottom-5 right-5 z-40 flex flex-col space-y-3">
        <Link
          href="/members"
          className="control flex items-center gap-2 border border-rose-500/30 bg-rose-600 px-3.5 py-3 text-xs font-semibold text-white hover:bg-rose-700"
          title="জরুরি রক্তদাতা খুঁজুন"
        >
          <Droplet className="h-4 w-4 fill-current" />
          <span className="hidden sm:inline">জরুরি রক্তদাতা</span>
        </Link>

        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="control self-end border border-slate-700 bg-slate-900 p-3 text-slate-200 hover:bg-slate-800"
            aria-label="Scroll to top"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
      </div>
    </>
  );
}
