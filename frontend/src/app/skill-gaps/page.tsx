'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { AlertTriangle, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { SkillGapAnalysis } from '@/types';

export default function SkillGapAnalysisPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [gaps, setGaps] = useState<SkillGapAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGaps();
  }, []);

  const fetchGaps = async () => {
    try {
      const res = await api.get('/analysis/skill-gaps');
      setGaps(res.data);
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
        <Navbar title="AI Skill Gap Analysis & Priority Scoring" />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          {/* Header Banner */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-amber-950 via-slate-900 to-indigo-950 border border-amber-900/40">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
              Explainable Priority Engine
            </span>
            <h1 className="text-3xl font-black text-white tracking-tight mt-2">Identify & Bridge Skill Gaps</h1>
            <p className="text-xs text-slate-300 mt-1">Calculated from verified senior profiles in your target industry.</p>
          </div>

          {/* Prioritized Gaps Grid */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              Prioritized Missing Competencies
            </h3>

            <div className="space-y-3">
              {gaps?.prioritized_gaps.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-850 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{item.skill}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.priority === 'High' ? 'bg-red-950 text-red-400 border border-red-800' :
                        item.priority === 'Medium' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {item.priority} Priority
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{item.reason}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs font-mono font-bold text-amber-400">{item.percentage}% of Seniors</p>
                      <p className="text-[10px] text-slate-500">Industry Prevalence</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
