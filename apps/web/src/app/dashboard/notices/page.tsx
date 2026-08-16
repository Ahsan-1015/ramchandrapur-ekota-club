'use client';

import React, { useEffect, useState } from 'react';
import { Bell, PlusCircle, Pin, FileText, Download, Trash2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { INotice, NoticeCategory } from '@ramchandrapur/types';

export default function NoticesDashboardPage() {
  const [notices, setNotices] = useState<INotice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form state
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'GENERAL' as NoticeCategory,
    isPinned: false,
    publisherRole: 'Secretary',
    attachmentUrl: '',
  });

  useEffect(() => {
    fetchNotices();
  }, []);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4000);
  };

  async function fetchNotices() {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/v1/notices');
      const data = await res.json();
      if (data.success) {
        setNotices(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch notices:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/v1/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'নতুন অফিশিয়াল নোটিশ সফলভাবে প্রকাশ করা হয়েছে!');
        setShowModal(false);
        setForm({ title: '', content: '', category: 'GENERAL', isPinned: false, publisherRole: 'Secretary', attachmentUrl: '' });
        fetchNotices();
      } else {
        showToast('error', data.message || 'নোটিশ প্রকাশে সমস্যা হয়েছে');
      }
    } catch (err: any) {
      showToast('error', err.message || 'সার্ভার সংযোগ সমস্যা');
    }
  };

  const handleTogglePin = async (noticeId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/v1/notices/${noticeId}/pin`, {
        method: 'PATCH',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'পিন স্ট্যাটাস পরিবর্তন করা হয়েছে');
        fetchNotices();
      }
    } catch (err) {
      showToast('error', 'পিন স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে');
    }
  };

  const handleDeleteNotice = async (noticeId: string) => {
    if (!confirm('আপনি কি সত্যিই এই নোটিশটি মুছে ফেলতে চান?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/v1/notices/${noticeId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'নোটিশটি মুছে ফেলা হয়েছে');
        fetchNotices();
      }
    } catch (err) {
      showToast('error', 'নোটিশ মোছা সম্ভব হয়নি');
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
            <Bell className="w-5 h-5 text-emerald-400" /> অফিশিয়াল নোটিশ বোর্ড ও ঘোষণা
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            ক্লাবের অফিশিয়াল সিদ্ধান্ত, জরুরি নোটিশ এবং সংযুক্তি প্রকাশ কেন্দ্র।
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 text-xs flex items-center gap-2 transition-all"
        >
          <PlusCircle className="w-4 h-4" /> নতুন নোটিশ প্রকাশ করুন
        </button>
      </div>

      {/* Notices List */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-3">
          <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
          নোটিশ লোড হচ্ছে...
        </div>
      ) : notices.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 p-12 text-center rounded-3xl space-y-3">
          <Bell className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-slate-300 font-bold text-base">কোনো নোটিশ প্রকাশ করা হয়নি</h3>
          <p className="text-slate-500 text-xs">নতুন নোটিশ প্রকাশ করতে উপরের বাটনে ক্লিক করুন</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((n) => {
            const noticeId = (n._id || n.id)!;
            return (
              <div key={noticeId} className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl space-y-3 relative shadow-xl">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleTogglePin(noticeId)}
                      title={n.isPinned ? 'আনপিন করুন' : 'পিন করুন'}
                      className="flex items-center gap-1 text-xs"
                    >
                      <Pin className={`w-4 h-4 ${n.isPinned ? 'text-amber-400 fill-amber-400/20' : 'text-slate-600 hover:text-slate-300'}`} />
                    </button>
                    <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-800/40">
                      {n.category}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 text-xs text-slate-500">
                    <span>{n.date || 'আজ'}</span>
                    <button
                      onClick={() => handleDeleteNotice(noticeId)}
                      className="text-slate-500 hover:text-rose-400 transition-colors"
                      title="নোটিশ মুছুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-100">{n.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{n.content}</p>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500">প্রকাশক: {n.publisherRole || 'সাধারণ সম্পাদক'}</span>
                  {n.attachmentUrl && (
                    <a
                      href={n.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> ডাউনলোড সংযুক্তি
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Notice Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-400" /> নতুন অফিশিয়াল নোটিশ প্রকাশ করুন
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNotice} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold">নোটিশের শিরোনাম *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: জরুরি মাসিক সাধারণ সভা সংক্রান্ত বিজ্ঞপ্তি"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold">ক্যাটাগরি *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as NoticeCategory })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="GENERAL">GENERAL (সাধারণ)</option>
                    <option value="MEETING">MEETING (সভা)</option>
                    <option value="FINANCE">FINANCE (আর্থিক)</option>
                    <option value="EMERGENCY">EMERGENCY (জরুরি)</option>
                    <option value="EVENT">EVENT (ইভেন্ট)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-semibold">প্রকাশকের পদবী</label>
                  <input
                    type="text"
                    value={form.publisherRole}
                    onChange={(e) => setForm({ ...form, publisherRole: e.target.value })}
                    placeholder="যেমন: সাধারণ সম্পাদক"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold">নোটিশের বিস্তারিত বক্তব্য *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="নোটিশের বিস্তারিত বিবরণ লিখুন..."
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="isPinned"
                  checked={form.isPinned}
                  onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-800 text-emerald-500 focus:ring-0"
                />
                <label htmlFor="isPinned" className="text-slate-300 cursor-pointer">
                  গুরুত্বপূর্ণ নোটিশ হিসেবে উপরে পিন (Pin) করে রাখুন
                </label>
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
                  নোটিশ প্রকাশ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
