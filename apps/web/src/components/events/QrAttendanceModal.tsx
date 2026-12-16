'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  AlertCircle,
  Download,
  QrCode,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { IEvent, IEventAttendee } from '@ramchandrapur/types';
import { apiUrl } from '@/lib/api';
import { QrCodeImage } from '@/components/QrCodeImage';

interface QrAttendanceModalProps {
  event: IEvent;
  onClose: () => void;
  onUpdated: (updatedEvent: IEvent) => void;
}

const SCANNER_REGION_ID = 'rec-qr-camera-region';

export function QrAttendanceModal({ event, onClose, onUpdated }: QrAttendanceModalProps) {
  const [activeTab, setActiveTab] = useState<'camera' | 'manual'>('camera');
  const [cameraRunning, setCameraRunning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualId, setManualId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const scannerRef = useRef<any>(null);
  const lastScanRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const submittingRef = useRef(false);

  const eventId = (event._id || event.id)!;
  const attendees: IEventAttendee[] = Array.isArray(event.attendees) ? event.attendees : [];

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors when modal closes quickly
      }
      scannerRef.current = null;
    }
    setCameraRunning(false);
  };

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  useEffect(() => {
    if (activeTab !== 'camera' && cameraRunning) {
      void stopCamera();
    }
  }, [activeTab, cameraRunning]);

  const submitCheckIn = async (membershipCode?: string) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setScanFeedback(null);

    try {
      const res = await fetch(apiUrl(`/events/${eventId}/attend`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(membershipCode ? { membershipId: membershipCode } : {}),
      });
      const data = await res.json();

      if (res.ok && data.success && data.data) {
        setScanFeedback({
          type: 'success',
          text: data.message || 'উপস্থিতি সফলভাবে রেকর্ড হয়েছে!',
        });
        setManualId('');
        onUpdated(data.data);
      } else {
        setScanFeedback({
          type: 'error',
          text: data.message || 'চেক-ইন ব্যর্থ হয়েছে',
        });
      }
    } catch {
      setScanFeedback({
        type: 'error',
        text: 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে',
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const startCamera = async () => {
    setCameraError('');
    setScanFeedback(null);

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      await stopCamera();

      const scanner = new Html5Qrcode(SCANNER_REGION_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText: string) => {
          const now = Date.now();
          if (
            lastScanRef.current.code === decodedText &&
            now - lastScanRef.current.time < 3000
          ) {
            return;
          }
          lastScanRef.current = { code: decodedText, time: now };
          void submitCheckIn(decodedText);
        },
        () => {
          // Per-frame decode misses are expected while aligning camera
        },
      );

      setCameraRunning(true);
    } catch (err: any) {
      setCameraError(
        err?.message ||
          'ক্যামেরা চালু করা যায়নি। ব্রাউজার ক্যামেরা পারমিশন দিন অথবা ম্যানুয়াল আইডি ব্যবহার করুন।',
      );
      setCameraRunning(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    void submitCheckIn(manualId.trim());
  };

  const handleExportCsv = () => {
    const header = ['Membership ID', 'Name (BN)', 'Name (EN)', 'Blood Group', 'Checked In At'];
    const rows = attendees.map((a) => [
      a.membershipId,
      a.fullNameBn || '',
      a.fullNameEn || '',
      a.bloodGroup || '',
      a.checkedInAt || '',
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.qrCodeToken || 'event'}-attendees.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-6 space-y-5 shadow-2xl relative my-auto">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
            <QrCode className="w-4 h-4 text-emerald-400" /> QR উপস্থিতি ডিজিটাল স্ক্যানার
          </h3>
          <button
            onClick={() => {
              void stopCamera();
              onClose();
            }}
            className="text-slate-400 hover:text-slate-100"
            aria-label="Close scanner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-3">
          <div className="min-w-0">
            <h4 className="font-bold text-slate-100 text-sm truncate">{event.title}</h4>
            <p className="text-[11px] text-slate-400 font-mono">
              Token: {event.qrCodeToken || 'EVT-REC-2026'}
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] text-slate-400 block">মোট উপস্থিতি</span>
            <span className="text-lg font-extrabold text-emerald-400">
              {event.attendeesCount || 0} জন
            </span>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('camera')}
            className={`py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'camera'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-3.5 h-3.5" /> ক্যামেরা স্ক্যানার
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'manual'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" /> ম্যানুয়াল আইডি / QR
          </button>
        </div>

        {scanFeedback && (
          <div
            className={`p-3 rounded-xl text-xs border flex items-center gap-2 ${
              scanFeedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {scanFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{scanFeedback.text}</span>
          </div>
        )}

        {activeTab === 'camera' ? (
          <div className="space-y-3">
            <div
              id={SCANNER_REGION_ID}
              className="w-full min-h-[220px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center text-xs text-slate-500"
            >
              {!cameraRunning && 'ক্যামেরা চালু করতে নিচের বাটনে ক্লিক করুন'}
            </div>

            {cameraError && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl p-2.5">
                {cameraError}
              </p>
            )}

            <button
              type="button"
              onClick={cameraRunning ? () => void stopCamera() : () => void startCamera()}
              disabled={submitting}
              className={`w-full font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all ${
                cameraRunning
                  ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
              }`}
            >
              {cameraRunning ? (
                <>
                  <CameraOff className="w-4 h-4" /> ক্যামেরা বন্ধ করুন
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" /> লাইভ QR ক্যামেরা চালু করুন
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <input
                type="text"
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="সদস্য আইডি লিখুন (যেমন: REC-2026-0001)"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting || !manualId.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shrink-0"
              >
                {submitting ? '...' : 'চেক-ইন'}
              </button>
            </form>

            <div className="flex items-center justify-between gap-4 bg-slate-950 border border-slate-800 rounded-2xl p-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-200">ইভেন্ট QR কোড ও দ্রুত কাউন্ট</p>
                <p className="text-[11px] text-slate-400">
                  সদস্য আইডি ছাড়া দ্রুত উপস্থিতি যোগ করতে নিচের বাটন ব্যবহার করুন।
                </p>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void submitCheckIn()}
                  className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold px-3 py-1.5 rounded-lg text-[11px]"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> +১ দ্রুত উপস্থিতি যোগ
                </button>
              </div>
              <div className="w-20 h-20 bg-white rounded-xl p-1.5 flex items-center justify-center shrink-0">
                <QrCodeImage value={event.qrCodeToken || eventId} size={72} className="w-full h-full" />
              </div>
            </div>
          </div>
        )}

        {/* Checked-in Members List */}
        <div className="border-t border-slate-800 pt-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200">
              উপস্থিত সদস্য তালিকা ({attendees.length})
            </span>
            {attendees.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> CSV ডাউনলোড
              </button>
            )}
          </div>

          {attendees.length === 0 ? (
            <p className="text-[11px] text-slate-500 text-center py-3 bg-slate-950/60 rounded-xl border border-slate-800/70">
              এখনো কোনো সদস্য QR স্ক্যান করে চেক-ইন করেননি
            </p>
          ) : (
            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
              {attendees.map((a) => (
                <div
                  key={a.membershipId}
                  className="flex items-center justify-between text-xs bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-200 truncate">
                      {a.fullNameBn || a.fullNameEn || a.membershipId}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {a.membershipId} {a.bloodGroup ? `· ${a.bloodGroup}` : ''}
                    </p>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono shrink-0">
                    {new Date(a.checkedInAt).toLocaleTimeString('bn-BD', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
