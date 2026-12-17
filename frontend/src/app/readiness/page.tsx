'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { BarChart3, Info, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { PlacementReadiness } from '@/types';

export default function ReadinessDashboardPage() {
  const router = useRouter();
  const [readiness, setReadiness] = useState<PlacementReadiness | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<any>(null);

  useEffect(() => {
    fetchReadiness();
  }, []);

  const fetchReadiness = async () => {
    try {
      const res = await api.get('/analysis/readiness');
      setReadiness(res.data);
      if (res.data.explainable_breakdown.length > 0) {
        setSelectedMetric(res.data.explainable_breakdown[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="student" userName="User" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Placement Readiness Dashboard" />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          {/* Important Disclaimer Banner (Requirement 24) */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs flex items-center gap-3">
            <Info className="w-5 h-5 text-sky-400 shrink-0" />
            <p className="text-slate-300">
              <span className="font-bold text-white">Explainable Scoring Notice:</span> This score represents profile similarity to available successful senior profiles and should not be interpreted as a guarantee of placement.
            </p>
          </div>

          {/* Overall Score */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border border-sky-900/40 text-center">
            <p className="text-xs font-bold text-sky-400 uppercase tracking-wider">Overall Placement Readiness Score</p>
            <h1 className="text-6xl font-black text-white mt-2">{readiness?.overall_readiness || 0}%</h1>
            <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto">
              Composite weighted average of technical skills depth, portfolio projects, industrial internships, and resume ATS score.
            </p>
          </div>

          {/* Metrics List with Click-to-Explain */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
                Score Components (Click to Inspect)
              </h3>

              <div className="space-y-3">
                {readiness?.explainable_breakdown.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedMetric(item)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedMetric?.metric === item.metric
                        ? 'bg-sky-950/60 border-sky-500 shadow-md'
                        : 'bg-slate-950 border-slate-850 hover:border-slate-750'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-white">{item.metric}</span>
                      <span className="text-xs font-black text-sky-400">{item.score}% ({item.weight})</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-2">
                      <div className="bg-sky-500 h-2 rounded-full" style={{ width: `${item.score}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Click Explanation Detail Card */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
                  Score Calculation Details
                </h3>

                {selectedMetric ? (
                  <div className="mt-4 space-y-3">
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-850">
                      <p className="text-xs font-bold text-sky-400 uppercase tracking-wider">{selectedMetric.metric}</p>
                      <h4 className="text-3xl font-black text-white mt-1">{selectedMetric.score}%</h4>
                      <p className="text-xs text-slate-300 mt-2">{selectedMetric.details}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 text-xs text-slate-400 space-y-1">
                      <p className="font-semibold text-slate-200">How this metric is computed:</p>
                      <p>• Evaluates completeness against verified alumni benchmarks.</p>
                      <p>• Applies weight factor {selectedMetric.weight} to overall readiness calculation.</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 mt-4">Click any score component on the left to inspect its calculation.</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
