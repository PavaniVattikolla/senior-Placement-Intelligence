'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { 
  FileText, Sparkles, CheckCircle2, AlertTriangle, 
  ArrowRight, Award, Lightbulb, RefreshCw, Upload 
} from 'lucide-react';
import { ResumeAnalysisResult } from '@/types';

export default function ResumeAnalysisPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(rawUser));
    fetchAnalysis();
  }, []);

  const fetchAnalysis = async () => {
    try {
      const res = await api.get('/analysis/resume-review');
      setAnalysis(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="student" userName={user?.name} userEmail={user?.email} onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="AI Resume Review & ATS Optimizer" />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          {/* Header Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border border-purple-900/40 flex justify-between items-center">
            <div>
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold">
                AI NLP Resume Evaluation Engine
              </span>
              <h2 className="text-2xl font-black text-white mt-2">Resume Quality & ATS Readability</h2>
              <p className="text-xs text-slate-300 mt-1">Non-fabricated, actionable feedback to maximize interview callbacks.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push('/resume')}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-2"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Resume</span>
              </button>
              <button
                onClick={fetchAnalysis}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-Analyze</span>
              </button>
            </div>
          </div>

          {/* Scores Overview Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">ATS Readability Score</p>
                <h3 className="text-4xl font-black text-white mt-2">{analysis?.ats_score || 0}%</h3>
                <p className="text-[11px] text-slate-400 mt-1">Structure, parsing clarity & formatting</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-purple-950 border border-purple-800 flex items-center justify-center text-purple-400 font-bold text-lg">
                {analysis?.ats_score || 0}%
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Skill Keyword Coverage</p>
                <h3 className="text-4xl font-black text-white mt-2">{analysis?.skill_coverage_score || 0}%</h3>
                <p className="text-[11px] text-slate-400 mt-1">Technical skill taxonomy density</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-sky-950 border border-sky-800 flex items-center justify-center text-sky-400 font-bold text-lg">
                {analysis?.skill_coverage_score || 0}%
              </div>
            </div>
          </div>

          {/* Bullet Point Action Enhancements */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">Action-Verb Bullet Point Suggestions</h3>
            </div>

            <p className="text-xs text-slate-400">
              Replace passive descriptions with strong active verbs and measurable outcomes:
            </p>

            <div className="space-y-3">
              {analysis?.weak_descriptions.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-red-400 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-red-400"></span>
                    <span>Weak / Passive Original:</span>
                  </div>
                  <p className="text-xs text-slate-400 line-through bg-slate-900/50 p-2 rounded border border-slate-850 font-mono">
                    "{item.original}"
                  </p>

                  <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold pt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>Suggested Action Bullet:</span>
                  </div>
                  <p className="text-xs text-emerald-200 bg-emerald-950/40 p-2 rounded border border-emerald-900/60 font-semibold">
                    "{item.suggested}"
                  </p>
                </div>
              )) || <p className="text-xs text-slate-500">No passive bullet points detected.</p>}
            </div>
          </div>

          {/* Structure Feedback & Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400" />
                <span>Resume Structure Feedback</span>
              </h4>
              <ul className="space-y-2">
                {analysis?.structure_feedback.map((fb, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-sky-400 font-bold">•</span>
                    <span>{fb}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Missing Industry Keywords</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {analysis?.missing_critical_skills.map((sk, idx) => (
                  <span key={idx} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-950/60 text-amber-400 border border-amber-800">
                    + {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
