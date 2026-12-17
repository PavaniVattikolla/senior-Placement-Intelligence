'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Users, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { SimilarSeniorMatch } from '@/types';

export default function SimilarSeniorsPage() {
  const router = useRouter();
  const [seniors, setSeniors] = useState<SimilarSeniorMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSimilar();
  }, []);

  const fetchSimilar = async () => {
    try {
      const res = await api.get('/analysis/similar-seniors');
      setSeniors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="student" userName="User" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Seniors Like You — Vector Similarity" />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          <div className="p-8 rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-sky-950 border border-indigo-900/40">
            <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
              Profile Vector Matching
            </span>
            <h1 className="text-3xl font-black text-white tracking-tight mt-2">Placed Seniors With Profiles Similar to Yours</h1>
            <p className="text-xs text-slate-300 mt-1">Discover realistic career pathways from alumni who started with similar tech stacks.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {seniors.map((sen) => (
              <div key={sen.senior_id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-base font-bold text-white">{sen.name}</h3>
                      <p className="text-xs text-sky-400 font-semibold">{sen.role} @ {sen.company_name}</p>
                    </div>
                    <span className="text-xs font-black text-indigo-400 px-2.5 py-1 rounded-full bg-indigo-950 border border-indigo-800">
                      {sen.similarity_percentage}% Vector Match
                    </span>
                  </div>

                  <div className="pt-2">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Overlapping Competencies</p>
                    <div className="flex flex-wrap gap-1">
                      {sen.matching_skills.map((sk, idx) => (
                        <span key={idx} className="text-xs px-2 py-0.5 rounded bg-slate-950 text-slate-200 border border-slate-800">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <Link
                  href={`/seniors/${sen.senior_id}`}
                  className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-800 text-sky-400 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Explore Senior's 4-Year Journey</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
