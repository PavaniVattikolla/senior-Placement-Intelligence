'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { 
  Building2, Target, AlertTriangle, Users, ArrowRight, 
  Sparkles, ShieldCheck, CheckCircle2, TrendingUp, Search, Upload 
} from 'lucide-react';
import { PlacementReadiness, SkillGapAnalysis, SimilarSeniorMatch, Company } from '@/types';

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [readiness, setReadiness] = useState<PlacementReadiness | null>(null);
  const [gaps, setGaps] = useState<SkillGapAnalysis | null>(null);
  const [similarSeniors, setSimilarSeniors] = useState<SimilarSeniorMatch[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [searchTarget, setSearchTarget] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(rawUser);
    setUser(parsedUser);

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [readinessRes, gapsRes, similarRes, compRes] = await Promise.all([
        api.get('/analysis/readiness'),
        api.get('/analysis/skill-gaps'),
        api.get('/analysis/similar-seniors'),
        api.get('/companies')
      ]);

      setReadiness(readinessRes.data);
      setGaps(gapsRes.data);
      setSimilarSeniors(similarRes.data);
      setCompanies(compRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const userName = user?.name || 'Pavani';

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="student" userName={userName} userEmail={user?.email} onLogout={handleLogout} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Student Placement Dashboard" />

        <main className="p-6 space-y-6 max-w-7xl mx-auto w-full">
          {/* Welcome Banner & Search Bar */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border border-sky-900/40 relative overflow-hidden shadow-xl">
            <div className="relative z-10 max-w-2xl">
              <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-semibold">
                Senior Placement Intelligence Active
              </span>
              <h1 className="text-3xl font-extrabold text-white tracking-tight mt-3">
                Welcome back, <span className="bg-gradient-to-r from-sky-400 to-indigo-300 bg-clip-text text-transparent">{userName}</span> 👋
              </h1>
              <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                Benchmark your skills against successful seniors placed at your target companies.
              </p>

              {/* Target Company Quick Search */}
              <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={searchTarget}
                    onChange={(e) => setSearchTarget(e.target.value)}
                    placeholder="Search Amazon, Microsoft, TCS..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <Link
                  href={`/companies${searchTarget ? `?q=${searchTarget}` : ''}`}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <span>Search Company</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/resume"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Resume</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Overall Profile Match Score */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Placement Readiness Score</p>
                    <h3 className="text-3xl font-black text-white mt-1">{readiness?.overall_readiness || 78}%</h3>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-sky-950 border border-sky-800 flex items-center justify-center text-sky-400">
                    <Target className="w-6 h-6" />
                  </div>
                </div>

                <div className="w-full bg-slate-950 rounded-full h-3 mb-3 border border-slate-800">
                  <div 
                    className="bg-gradient-to-r from-sky-500 to-indigo-500 h-3 rounded-full transition-all duration-1000" 
                    style={{ width: `${readiness?.overall_readiness || 78}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-400 leading-normal">
                  Calculated against verified senior profiles in Amazon & Microsoft.
                </p>
              </div>

              <Link
                href="/readiness"
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-sky-400 hover:text-sky-300"
              >
                <span>View Full Readiness Breakdown</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Top Skill Gaps */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Missing Skill Gaps</p>
                    <h3 className="text-lg font-bold text-white mt-1">Priority Enhancements</h3>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-800 flex items-center justify-center text-amber-400">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2 mt-2">
                  {gaps?.prioritized_gaps.slice(0, 3).map((gap, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-850">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded bg-slate-800 text-[10px] font-bold text-slate-400 flex items-center justify-center">{idx + 1}</span>
                        <span className="text-xs font-semibold text-white">{gap.skill}</span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${gap.priority === 'High' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'}`}>
                        {gap.priority} Priority
                      </span>
                    </div>
                  )) || (
                    <>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950 text-xs font-semibold text-white">1. DSA (High Priority)</div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950 text-xs font-semibold text-white">2. AWS (Medium Priority)</div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950 text-xs font-semibold text-white">3. System Design</div>
                    </>
                  )}
                </div>
              </div>

              <Link
                href="/skill-gaps"
                className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-amber-400 hover:text-amber-300"
              >
                <span>Explore Skill Gap Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Seniors Like You */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Seniors Like You</p>
                    <h3 className="text-lg font-bold text-white mt-1">Profile Vector Similarity</h3>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-950/60 border border-indigo-800 flex items-center justify-center text-indigo-400">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2 mt-2">
                  {similarSeniors.slice(0, 3).map((sen, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-850">
                      <div>
                        <p className="text-xs font-semibold text-white">{sen.name}</p>
                        <p className="text-[10px] text-slate-400">{sen.company_name} • {sen.role}</p>
                      </div>
                      <span className="text-xs font-black text-indigo-400">{sen.similarity_percentage}% match</span>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href="/similar-seniors"
                className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-indigo-300"
              >
                <span>View All Matched Seniors</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Recent Company Insights Section */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Recent Company Placement Insights</h3>
                <p className="text-xs text-slate-400">Based on verified senior statistics & placement experiences</p>
              </div>
              <Link href="/companies" className="text-xs font-semibold text-sky-400 hover:underline">
                View All Companies →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {companies.slice(0, 4).map((comp) => (
                <Link
                  key={comp.id}
                  href={`/companies/${comp.id}`}
                  className="p-4 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-800 transition-all hover:border-sky-500/50 group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-sky-400 text-xs">
                      {comp.name.substring(0, 2)}
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                      {comp.verified_seniors_count} Verified Seniors
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors">{comp.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{comp.industry || 'Technology'}</p>
                </Link>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
