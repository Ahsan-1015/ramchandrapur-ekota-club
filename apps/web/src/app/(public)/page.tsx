'use client';

import React from 'react';
import { Navbar } from '@/components/home/Navbar';
import { HeroSection } from '@/components/home/HeroSection';
import { StatsSection } from '@/components/home/StatsSection';
import { BloodDonorWidget } from '@/components/home/BloodDonorWidget';
import { UpcomingEventsSection } from '@/components/home/UpcomingEventsSection';
import { NoticeBoardSection } from '@/components/home/NoticeBoardSection';
import { PresidentMessage } from '@/components/home/PresidentMessage';
import { DonationSection } from '@/components/home/DonationSection';
import { FAQSection } from '@/components/home/FAQSection';
import { FooterSection } from '@/components/home/FooterSection';
import { FloatingWidgets } from '@/components/home/FloatingWidgets';

export default function MasterHomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* 1. Sticky Navigation Bar */}
      <Navbar />

      {/* 2. Full-Screen Impact Hero Section */}
      <HeroSection />

      {/* 3. Live Statistics Counter */}
      <StatsSection />

      {/* 4. Interactive Blood Donor Quick Search Widget */}
      <BloodDonorWidget />

      {/* 5. Live Upcoming Events Showcase */}
      <UpcomingEventsSection />

      {/* 6. Live Official Notice Board */}
      <NoticeBoardSection />

      {/* 7. President's Speech & Leadership */}
      <PresidentMessage />

      {/* 8. 100% Financial Transparency Ledger */}
      <DonationSection />

      {/* 9. Interactive FAQ Accordion */}
      <FAQSection />

      {/* 10. Rich Footer Section */}
      <FooterSection />

      {/* 11. Floating Emergency Widgets */}
      <FloatingWidgets />
    </div>
  );
}
