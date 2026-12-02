'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, HeartHandshake, Menu, X } from 'lucide-react';

const links = [
  { label: 'পরিচিতি', href: '/about' },
  { label: 'রক্তদাতা', href: '/#blood-donors' },
  { label: 'ইভেন্ট', href: '/events' },
  { label: 'নোটিশ', href: '/notices' },
  { label: 'কমিটি', href: '/committee' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    setLoggedIn(Boolean(localStorage.getItem('user_email') || document.cookie.includes('token=')));
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 border-b transition-colors ${scrolled ? 'border-slate-800 bg-slate-950/95' : 'border-transparent bg-slate-950/80'}`}>
      <div className="site-wrap flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-emerald-500 text-slate-950"><HeartHandshake className="h-5 w-5" /></span>
          <span><span className="block text-sm font-semibold leading-4 text-slate-100">রামচন্দ্রপুর একতা ক্লাব</span><span className="font-mono text-[9px] text-slate-400">COMMUNITY RECORD</span></span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-slate-300 lg:flex">
          {links.map((link) => <Link key={link.href} href={link.href} className="transition-colors hover:text-emerald-400">{link.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-4 sm:flex">
          <Link href={loggedIn ? '/dashboard' : '/login'} className="text-sm text-slate-300 hover:text-slate-100">{loggedIn ? 'ড্যাশবোর্ড' : 'লগইন'}</Link>
          <Link href="/register" className="control inline-flex h-9 items-center gap-1.5 bg-emerald-500 px-3.5 text-xs font-semibold text-slate-950 hover:bg-emerald-600">সদস্য হন <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="control flex h-9 w-9 items-center justify-center border border-slate-800 text-slate-200 lg:hidden" aria-label="মেনু খুলুন">{menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      {menuOpen && <div className="border-t border-slate-800 bg-slate-950 lg:hidden"><nav className="site-wrap flex flex-col py-3 text-sm">{links.map((link) => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="border-b border-slate-900 py-3 text-slate-200">{link.label}</Link>)}<Link href="/register" onClick={() => setMenuOpen(false)} className="py-3 text-emerald-400">সদস্য হওয়ার আবেদন</Link></nav></div>}
    </header>
  );
}
