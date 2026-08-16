'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, PlusCircle, MapPin, Clock, QrCode, Users, Trash2, CheckCircle2, AlertCircle, X, ShieldCheck } from 'lucide-react';
import { IEvent, EventStatus } from '@ramchandrapur/types';

export default function EventsDashboardPage() {
  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState<IEvent | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New Event Form State
  const [form, setForm] = useState({
    title: '',
    description: '',
    venue: '',
    date: '',
    time: '',
    budget: '',
    status: 'UPCOMING' as EventStatus,
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4000);
  };

  async function fetchEvents() {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/v1/events');
      const data = await res.json();
      if (data.success) {
        setEvents(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/v1/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          budget: form.budget ? parseFloat(form.budget) : 0,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', `নতুন ইভেন্ট "${form.title}" সফলভাবে তৈরি করা হয়েছে!`);
        setShowModal(false);
        setForm({ title: '', description: '', venue: '', date: '', time: '', budget: '', status: 'UPCOMING' });
        fetchEvents();
      } else {
        showToast('error', data.message || 'ইভেন্ট তৈরিতে সমস্যা হয়েছে');
      }
    } catch (err: any) {
      showToast('error', err.message || 'সার্ভার সংযোগ সমস্যা');
    }
  };

  const handleUpdateStatus = async (eventId: string, newStatus: EventStatus) => {
    try {
      const res = await fetch(`http://localhost:5000/api/v1/events/${eventId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'ইভেন্ট স্ট্যাটাস পরিবর্তন করা হয়েছে');
        fetchEvents();
      }
    } catch (err) {
      showToast('error', 'স্ট্যাটাস আপডেট ব্যর্থ হয়েছে');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('আপনি কি সত্যিই এই ইভেন্টটি মুছে ফেলতে চান?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/v1/events/${eventId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'ইভেন্টটি মুছে ফেলা হয়েছে');
        fetchEvents();
      }
    } catch (err) {
      showToast('error', 'ইভেন্ট মোছা সম্ভব হয়নি');
    }
  };

  const handleRecordAttendance = async (eventId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/v1/events/${eventId}/attend`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'QR উপস্থিতি সফলভাবে সম্পন্ন হয়েছে!');
        fetchEvents();
        if (showQrModal && (showQrModal._id === eventId || showQrModal.id === eventId)) {
          setShowQrModal({ ...showQrModal, attendeesCount: (showQrModal.attendeesCount || 0) + 1 });
        }
      }
    } catch (err) {
      showToast('error', 'উপস্থিতি এনট্রি রেকর্ড ব্যর্থ');
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-6 right-6 z-50 p-4 rounded-2xl shadow-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 ${
            toastMessage.type === 'success'
              ? 'bg-slate-900 border-emerald-500/50 text-emerald-400'
              : 'bg-slate-900 border-rose-500/50 text-rose-400'
          }`}
        >
          {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="text-xs font-semibold">{toastMessage.text}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" /> সামাজিক ইভেন্ট ও অনুষ্ঠান ম্যানেজমেন্ট
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            ক্লাবের ক্রীড়া, সাংস্কৃতিক ও সামাজিক কর্মকাণ্ড পরিকল্পনা এবং QR স্ক্যানার ভিত্তিক উপস্থিতি।
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 text-xs flex items-center gap-2 transition-all"
        >
          <PlusCircle className="w-4 h-4" /> নতুন ইভেন্ট তৈরি করুন
        </button>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-3">
          <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
          ইভেন্ট লোড হচ্ছে...
        </div>
      ) : events.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 p-12 text-center rounded-3xl space-y-3">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-slate-300 font-bold text-base">কোনো ইভেন্ট যুক্ত করা হয়নি</h3>
          <p className="text-slate-500 text-xs">নতুন ইভেন্ট তৈরি করতে উপরের বাটনে ক্লিক করুন</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {events.map((ev) => {
            const eventId = (ev._id || ev.id)!;
            return (
              <div key={eventId} className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl relative overflow-hidden flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        ev.status === 'UPCOMING'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : ev.status === 'ONGOING'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : ev.status === 'COMPLETED'
                          ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}
                    >
                      {ev.status}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-mono">বাজেট: ৳ {Number(ev.budget || 0).toLocaleString()}</span>
                      <button
                        onClick={() => handleDeleteEvent(eventId)}
                        className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                        title="ইভেন্ট মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-100">{ev.title}</h3>
                  {ev.description && <p className="text-xs text-slate-400 line-clamp-2">{ev.description}</p>}

                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{ev.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>{ev.date} • {ev.time}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex justify-between items-center gap-2">
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-emerald-400" /> উপস্থিতি: {ev.attendeesCount || 0} জন
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <select
                      value={ev.status}
                      onChange={(e) => handleUpdateStatus(eventId, e.target.value as EventStatus)}
                      className="bg-slate-950 border border-slate-800 text-[11px] text-slate-300 rounded-lg px-2 py-1 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="UPCOMING">UPCOMING</option>
                      <option value="ONGOING">ONGOING</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>

                    <button
                      onClick={() => setShowQrModal(ev)}
                      className="bg-slate-800 hover:bg-slate-700 text-emerald-400 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
                    >
                      <QrCode className="w-4 h-4" /> QR স্ক্যান
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Event Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-400" /> নতুন সামাজিক ইভেন্ট যুক্ত করুন
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold">ইভেন্টের নাম / শিরোনাম *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: বিনামূল্যে রক্তদান শিবির ও মেডিকেল ক্যাম্প"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold">স্থান (Venue) *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ক্লাব মাঠ"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold">আ আনুমানিক বাজেট (৳)</label>
                  <input
                    type="number"
                    placeholder="যেমন: 15000"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold">তারিখ *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: ১৫ আগস্ট ২০২৬"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold">সময় *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: সকাল ৯:০০ টা"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold">বিস্তারিত বিবরণ</label>
                <textarea
                  rows={3}
                  placeholder="ইভেন্টের প্রয়োজনীয় নির্দেশনা বা অন্যান্য তথ্য..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-5 py-2 rounded-xl shadow-lg shadow-emerald-500/20"
                >
                  ইভেন্ট সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Attendance Scanner Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-6 space-y-6 shadow-2xl relative text-center">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <QrCode className="w-4 h-4 text-emerald-400" /> QR উপস্থিতি ডিজিটাল স্ক্যানার
              </h3>
              <button onClick={() => setShowQrModal(null)} className="text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-slate-200 text-base">{showQrModal.title}</h4>
              <div className="w-40 h-40 bg-white rounded-2xl mx-auto p-3 flex items-center justify-center shadow-lg border border-slate-700">
                <QrCode className="w-full h-full text-slate-950" />
              </div>
              <p className="text-xs text-slate-400 font-mono">Token: {showQrModal.qrCodeToken || 'EVT-REC-2026'}</p>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300">
                বর্তমান মোট উপস্থিতি: <span className="text-emerald-400 font-bold">{showQrModal.attendeesCount || 0}</span> জন
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleRecordAttendance((showQrModal._id || showQrModal.id)!)}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 text-xs transition-all flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" /> দ্রুত উপস্থিতি চেক-ইন রেকর্ড করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
