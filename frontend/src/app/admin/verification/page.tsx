'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { ShieldCheck, Check, X, AlertCircle } from 'lucide-react';

export default function AdminVerificationQueuePage() {
  const router = useRouter();
  const [pendingSeniors, setPendingSeniors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const res = await api.get('/admin/seniors/pending');
      setPendingSeniors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (seniorId: number, status: 'VERIFIED' | 'REJECTED') => {
    try {
      await api.post(`/admin/seniors/${seniorId}/verify`, {
        verification_status: status,
        notes: notes[seniorId] || ''
      });
      fetchPending();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="admin" userName="Admin" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Senior Verification Queue" />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Pending Senior Placement Verifications ({pendingSeniors.length})</span>
            </h3>

            {pendingSeniors.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No pending senior profiles in queue. All alumni submissions verified!
              </div>
            ) : (
              <div className="space-y-4">
                {pendingSeniors.map((senior) => (
                  <div key={senior.id} className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-white">{senior.name}</h4>
                        <p className="text-xs text-sky-400 font-semibold">{senior.role} @ {senior.company_name}</p>
                        <p className="text-[11px] text-slate-400">{senior.branch} • Class of {senior.grad_year}</p>
                      </div>

                      {senior.ctc_offered && (
                        <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                          {senior.ctc_offered}
                        </span>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        placeholder="Admin verification notes (optional)..."
                        value={notes[senior.id] || ''}
                        onChange={(e) => setNotes({ ...notes, [senior.id]: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        onClick={() => handleVerify(senior.id, 'VERIFIED')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/30"
                      >
                        <Check className="w-4 h-4" />
                        <span>Approve & Verify</span>
                      </button>

                      <button
                        onClick={() => handleVerify(senior.id, 'REJECTED')}
                        className="px-4 py-2 rounded-xl bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 font-bold text-xs flex items-center gap-1.5"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject Profile</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
