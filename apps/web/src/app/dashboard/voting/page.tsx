'use client';

import React, { useEffect, useState } from 'react';
import { Vote, PlusCircle, CheckCircle2, AlertCircle, Trash2, X } from 'lucide-react';
import { IPoll } from '@ramchandrapur/types';
import { useRbac } from '@/lib/rbac';
import { apiUrl } from '@/lib/api';

export default function VotingDashboardPage() {
  const { userEmail } = useRbac();
  const voterIdentifier =
    userEmail ||
    (typeof window !== 'undefined' ? localStorage.getItem('user_email') : null) ||
    'anonymous_user';

  const [polls, setPolls] = useState<IPoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New Poll Form
  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);

  useEffect(() => {
    fetchPolls();
  }, []);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4000);
  };

  async function fetchPolls() {
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/voting'));
      const data = await res.json();
      if (data.success) {
        setPolls(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch polls:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddOption = () => {
    if (options.length >= 6) return;
    setOptions([...options, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, idx) => idx !== index));
  };

  const handleOptionTextChange = (index: number, text: string) => {
    const newOptions = [...options];
    newOptions[index] = text;
    setOptions(newOptions);
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      showToast('error', 'অন্তত ২টি বিকল্প প্রদান করা আবশ্যক');
      return;
    }

    try {
      const res = await fetch(apiUrl('/voting'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, description, options: cleanOptions }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'নতুন ডিজিটাল মতামত পোল সফলভাবে তৈরি করা হয়েছে!');
        setShowModal(false);
        setQuestion('');
        setDescription('');
        setOptions(['', '']);
        fetchPolls();
      } else {
        showToast('error', data.message || 'পোল তৈরিতে সমস্যা হয়েছে');
      }
    } catch (err: any) {
      showToast('error', err.message || 'সার্ভার সংযোগ সমস্যা');
    }
  };

  const handleCastVote = async (pollId: string, optionIndex: number) => {
    try {
      const res = await fetch(apiUrl(`/voting/${pollId}/vote`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionIndex, voterIdentifier }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'আপনার ভোট সফলভাবে নিবন্ধিত হয়েছে!');
        fetchPolls();
      } else {
        showToast('error', data.message || 'ভোট গ্রহণে ব্যর্থ');
      }
    } catch (err: any) {
      showToast('error', err.message || 'সার্ভার সংযোগ সমস্যা');
    }
  };

  const handleDeletePoll = async (pollId: string) => {
    if (!confirm('আপনি কি সত্যিই এই পোলটি মুছে ফেলতে চান?')) return;
    try {
      const res = await fetch(apiUrl(`/voting/${pollId}`), {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'পোলটি মুছে ফেলা হয়েছে');
        fetchPolls();
      }
    } catch (err) {
      showToast('error', 'পোল মোছা সম্ভব হয়নি');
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
            <Vote className="w-5 h-5 text-emerald-400" /> ডিজিটাল ভোট ও গণতান্ত্রিক নির্বাচন
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            গোপন ব্যালট পেপার ও টোকেন ভিত্তিক সুরক্ষিত অনলাইন পোলিং ও মতামত জরিপ।
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 text-xs flex items-center gap-2 transition-all"
        >
          <PlusCircle className="w-4 h-4" /> নতুন পোল তৈরি করুন
        </button>
      </div>

      {/* Polls List */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm flex items-center justify-center gap-3">
          <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
          পোল লোড হচ্ছে...
        </div>
      ) : polls.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 p-12 text-center rounded-3xl space-y-3">
          <Vote className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-slate-300 font-bold text-base">কোনো সক্রিয় পোল নেই</h3>
          <p className="text-slate-500 text-xs">নতুন পোল তৈরি করতে উপরের বাটনে ক্লিক করুন</p>
        </div>
      ) : (
        <div className="space-y-6">
          {polls.map((poll) => {
            const pollId = (poll._id || poll.id)!;
            const totalVotes = poll.totalVotes || poll.options.reduce((acc, o) => acc + (o.votesCount || 0), 0);
            const userHasVoted = poll.options.some((opt) => opt.voters?.includes(voterIdentifier));

            return (
              <div key={pollId} className="bg-slate-900/80 border border-slate-800 p-8 rounded-3xl space-y-6 shadow-2xl relative">
                <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider block">
                        সক্রিয় পোল (Active Opinion Poll)
                      </span>
                      {userHasVoted && (
                        <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full font-bold">
                          ✓ আপ‌নি ভোট দিয়েছেন
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-100">{poll.question}</h3>
                    {poll.description && <p className="text-xs text-slate-400">{poll.description}</p>}
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
                      মোট ভোট: {totalVotes}
                    </span>
                    <button
                      onClick={() => handleDeletePoll(pollId)}
                      className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                      title="পোল মুছুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {poll.options.map((opt, idx) => {
                    const votes = opt.votesCount || 0;
                    const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                    const isMyChoice = opt.voters?.includes(voterIdentifier);

                    return (
                      <div key={idx} className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl space-y-2 relative overflow-hidden">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-medium text-slate-200 z-10 relative">
                          <span className="font-semibold text-sm flex items-center gap-2">
                            {idx + 1}. {opt.optionText}
                            {isMyChoice && <span className="text-emerald-400 text-xs font-bold">(আপনার পছন্দ)</span>}
                          </span>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-emerald-400 font-bold">
                              {votes} ভোট ({pct}%)
                            </span>
                            {!userHasVoted && (
                              <button
                                onClick={() => handleCastVote(pollId, idx)}
                                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs transition-all shadow-md shadow-emerald-500/20"
                              >
                                ভোট দিন
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Poll Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <Vote className="w-5 h-5 text-emerald-400" /> নতুন মতামত পোল তৈরি করুন
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePoll} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold">পোলের প্রশ্ন / বিষয় *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: রামচন্দ্রপুর বার্ষিক টুর্নামেন্টের খেলা কোনটি হওয়া উচিত?"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold">বিবরণ (ঐচ্ছিক)</label>
                <input
                  type="text"
                  placeholder="সদস্যদের জন্য অতিরিক্ত দিকনির্দেশনা..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-slate-300 font-semibold">ভোটের বিকল্পসমূহ (Options) *</label>
                  {options.length < 6 && (
                    <button
                      type="button"
                      onClick={handleAddOption}
                      className="text-emerald-400 text-[11px] font-semibold hover:underline flex items-center gap-1"
                    >
                      + বিকল্প যোগ করুন
                    </button>
                  )}
                </div>

                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-slate-500 font-mono w-4">{idx + 1}.</span>
                    <input
                      type="text"
                      required
                      placeholder={`বিকল্প ${idx + 1}`}
                      value={opt}
                      onChange={(e) => handleOptionTextChange(idx, e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(idx)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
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
                  পোল তৈরি করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
