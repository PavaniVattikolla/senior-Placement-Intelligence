'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { 
  Users, ShieldCheck, Building2, FileText, 
  TrendingUp, Award, CheckCircle2, ArrowRight 
} from 'lucide-react';
import { AdminAnalytics } from '@/types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/admin/analytics');
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="admin" userName="Administrator" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="System Administrator Console" />

        <main className="p-6 space-y-6 max-w-6xl mx-auto w-full">
          {/* Header Banner */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-sky-950 border border-emerald-900/40 flex justify-between items-center">
            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                Platform Admin Operational Panel
              </span>
              <h1 className="text-3xl font-black text-white tracking-tight mt-2">Placement Analytics & Verification</h1>
              <p className="text-xs text-slate-300 mt-1">Review pending senior alumni profiles and monitor platform usage.</p>
            </div>

            <Link
              href="/admin/verification"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Pending Queue ({analytics?.pending_verifications || 0})</span>
            </Link>
          </div>

          {/* Metric KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Students</p>
              <h3 className="text-3xl font-black text-white mt-1">{analytics?.total_students || 0}</h3>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verified Seniors</p>
              <h3 className="text-3xl font-black text-emerald-400 mt-1">{analytics?.verified_seniors || 0}</h3>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Companies</p>
              <h3 className="text-3xl font-black text-sky-400 mt-1">{analytics?.total_companies || 0}</h3>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resumes Scanned</p>
              <h3 className="text-3xl font-black text-purple-400 mt-1">{analytics?.total_resumes || 0}</h3>
            </div>
          </div>

          {/* Most Searched Companies & Skills in Demand */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                <Building2 className="w-5 h-5 text-sky-400" />
                <span>Most Searched Placement Companies</span>
              </h3>

              <div className="space-y-2">
                {analytics?.most_searched_companies.map((c, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-slate-950 border border-slate-850">
                    <div>
                      <p className="text-xs font-bold text-white">{c.name}</p>
                      <p className="text-[10px] text-slate-400">{c.verified_seniors} Verified Profiles</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-sky-400">{c.searches} student searches</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <span>Top Industry Skills in Demand</span>
              </h3>

              <div className="space-y-2">
                {analytics?.top_skills_in_demand.map((s, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-slate-950 border border-slate-850">
                    <span className="text-xs font-bold text-white">{s.skill}</span>
                    <span className="text-xs font-mono text-emerald-400">{s.demand_count}% student demand</span>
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
