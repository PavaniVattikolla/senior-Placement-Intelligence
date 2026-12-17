'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { 
  Target, Check, X, AlertTriangle, CheckCircle2, 
  Sparkles, ArrowRight, ShieldCheck, HelpCircle 
} from 'lucide-react';
import { ProfileMatchScore } from '@/types';

function SemanticComparisonContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCompany = searchParams.get('company') || 'Amazon';

  const [company, setCompany] = useState(initialCompany);
  const [matchData, setMatchData] = useState<ProfileMatchScore | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComparison(company);
  }, [company]);

  const fetchComparison = async (compName: string) => {
    setLoading(true);
    try {
      const res = await api.get('/analysis/comparison', { params: { company: compName } });
      setMatchData(res.data);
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
        <Navbar title="Semantic Profile & Resume Comparison" />

        <main className="p-6 space-y-6 max-w-6xl mx-auto w-full">
          {/* Company Selector Header */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border border-sky-900/40 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-semibold">
                Semantic AI Profile Matcher
              </span>
              <h1 className="text-3xl font-black text-white tracking-tight mt-2">Target Company Benchmarking</h1>
              <p className="text-xs text-slate-300 mt-1">Comparing your skills & projects against placed senior vectors.</p>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-2xl border border-slate-800">
              <label className="text-xs font-bold text-slate-400 pl-2">Company:</label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="bg-slate-900 text-white text-xs font-bold px-3 py-2 rounded-xl border border-slate-700 focus:outline-none"
              >
                <option value="Amazon">Amazon</option>
                <option value="Microsoft">Microsoft</option>
                <option value="Google">Google</option>
                <option value="TCS">TCS</option>
              </select>
            </div>
          </div>

          {/* Explainable Match Score Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Profile Match Score</p>
                <h3 className="text-4xl font-black text-white mt-2">{matchData?.overall_match_score || 0}%</h3>
                <div className="w-full bg-slate-950 rounded-full h-3 mt-3 border border-slate-800">
                  <div
                    className="bg-gradient-to-r from-sky-500 to-indigo-500 h-3 rounded-full"
                    style={{ width: `${matchData?.overall_match_score || 0}%` }}
                  ></div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-4 leading-normal">
                {matchData?.explanation}
              </p>
            </div>

            {/* Sub-Metric Score Breakdown */}
            <div className="md:col-span-2 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Scoring Breakdown</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-855">
                  <p className="text-[11px] text-slate-400">Technical Skill Match</p>
                  <p className="text-lg font-bold text-sky-400 mt-1">{matchData?.skill_match_score}%</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-855">
                  <p className="text-[11px] text-slate-400">Project Similarity</p>
                  <p className="text-lg font-bold text-indigo-400 mt-1">{matchData?.project_similarity_score}%</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-855">
                  <p className="text-[11px] text-slate-400">Internship Alignment</p>
                  <p className="text-lg font-bold text-purple-400 mt-1">{matchData?.experience_similarity_score}%</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-855">
                  <p className="text-[11px] text-slate-400">Target Role Alignment</p>
                  <p className="text-lg font-bold text-emerald-400 mt-1">{matchData?.role_alignment_score}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Visual Matrix Table */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles className="w-5 h-5 text-sky-400" />
              <span>Skill Overlap Matrix: YOU vs SUCCESSFUL SENIORS</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Technology / Skill</th>
                    <th className="py-3 px-4 text-center bg-sky-950/40 text-sky-400">YOUR PROFILE</th>
                    <th className="py-3 px-4 text-center">Aarav (SDE-1)</th>
                    <th className="py-3 px-4 text-center">Ananya (SDE)</th>
                    <th className="py-3 px-4 text-center">Rohan (SDE)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {['Python', 'SQL', 'React', 'REST APIs', 'DSA', 'AWS', 'System Design', 'Docker'].map((sk) => {
                    const youHas = ['Python', 'SQL', 'React', 'REST APIs', 'Git', 'PostgreSQL'].includes(sk);
                    const aaravHas = ['DSA', 'Java', 'Python', 'AWS', 'SQL', 'System Design', 'REST APIs'].includes(sk);
                    const ananyaHas = ['C++', 'DSA', 'Azure', 'React', 'Node.js', 'SQL', 'System Design'].includes(sk);
                    const rohanHas = ['C++', 'DSA', 'Python', 'System Design', 'Docker', 'REST APIs'].includes(sk);

                    return (
                      <tr key={sk} className="hover:bg-slate-850/50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-200">{sk}</td>
                        <td className="py-3 px-4 text-center bg-sky-950/20">
                          {youHas ? <Check className="w-4 h-4 text-emerald-400 mx-auto font-bold" /> : <span className="text-slate-600">-</span>}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {aaravHas ? <Check className="w-4 h-4 text-sky-400 mx-auto" /> : <span className="text-slate-600">-</span>}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {ananyaHas ? <Check className="w-4 h-4 text-sky-400 mx-auto" /> : <span className="text-slate-600">-</span>}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {rohanHas ? <Check className="w-4 h-4 text-sky-400 mx-auto" /> : <span className="text-slate-600">-</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Strong Matches vs Skill Gaps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Strong Skill Matches ({matchData?.strong_matches.length})</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {matchData?.strong_matches.map((m, idx) => (
                  <span key={idx} className="text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-300">
                    ✓ {m}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Identified Skill Gaps ({matchData?.skill_gaps.length})</span>
              </h4>
              <div className="space-y-2">
                {matchData?.skill_gaps.slice(0, 4).map((g, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-855 text-xs">
                    <span className="font-semibold text-white">{g.skill}</span>
                    <span className="text-[10px] text-amber-400 font-mono">{g.reason}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function SemanticComparisonPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">Loading Comparison Matrix...</div>}>
      <SemanticComparisonContent />
    </Suspense>
  );
}
