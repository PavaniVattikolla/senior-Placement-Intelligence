'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { 
  Building2, Users, Target, ShieldCheck, ArrowRight, 
  BarChart3, Award, BookOpen, CheckCircle2 
} from 'lucide-react';
import { CompanyIntelligence } from '@/types';

export default function CompanyDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const companyId = params.id;

  const [intel, setIntel] = useState<CompanyIntelligence | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanyIntel();
  }, [companyId]);

  const fetchCompanyIntel = async () => {
    try {
      const res = await api.get(`/companies/${companyId}/intelligence`);
      setIntel(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">Loading Intelligence Data...</div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="student" userName="User" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={`${intel?.company_name || 'Company'} Intelligence Dashboard`} />

        <main className="p-6 space-y-6 max-w-6xl mx-auto w-full">
          {/* Company Title Banner & Sample Size Indicator */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border border-sky-900/40 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Based on {intel?.sample_size || 0} Verified Senior Profiles</span>
                </span>
              </div>
              <h1 className="text-3xl font-black text-white tracking-tight">{intel?.company_name}</h1>
              <p className="text-xs text-slate-300 mt-1">Aggregated placement statistics, skill frequencies & senior journeys.</p>
            </div>

            <Link
              href={`/comparison?company=${encodeURIComponent(intel?.company_name || '')}`}
              className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-lg shadow-sky-600/30 transition-all flex items-center justify-center gap-2"
            >
              <Target className="w-4 h-4" />
              <span>Compare My Profile</span>
            </Link>
          </div>

          {/* Sample Size Warning if low */}
          {intel && intel.sample_size === 0 && (
            <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs">
              We don't have enough verified senior profiles for this company yet. Statistics will automatically update as seniors upload their verified placement data.
            </div>
          )}

          {/* Common Skills Frequency Bar Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-sky-400" />
                  <span>Most Common Senior Skills</span>
                </h3>
                <span className="text-[11px] text-slate-500 font-mono">Frequency %</span>
              </div>

              <div className="space-y-3">
                {intel?.common_skills.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-200">{item.skill}</span>
                      <span className="text-sky-400 font-mono">{item.percentage}% ({item.count} seniors)</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-850">
                      <div
                        className="bg-gradient-to-r from-sky-500 to-indigo-500 h-2 rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Roles Distribution & Technologies */}
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                  <Award className="w-5 h-5 text-indigo-400" />
                  <span>Placed Roles Distribution</span>
                </h3>
                <div className="space-y-2">
                  {intel?.roles_distribution.map((r, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-850">
                      <span className="text-xs font-bold text-white">{r.role}</span>
                      <span className="text-xs font-mono text-indigo-400">{r.percentage}% of placed seniors</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                  <BookOpen className="w-5 h-5 text-purple-400" />
                  <span>Common Technologies</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {intel?.common_technologies.map((t, idx) => (
                    <span key={idx} className="text-xs font-semibold px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-slate-200">
                      {t.technology} ({t.percentage}%)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Verified Seniors List */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Users className="w-5 h-5 text-emerald-400" />
              <span>Verified Seniors Placed at {intel?.company_name}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {intel?.verified_seniors.map((senior) => (
                <div key={senior.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-white">{senior.name}</h4>
                      <p className="text-xs text-sky-400 font-semibold">{senior.role} @ {senior.company_name}</p>
                      <p className="text-[11px] text-slate-400">{senior.branch} • Class of {senior.grad_year}</p>
                    </div>
                    {senior.ctc_offered && (
                      <span className="text-xs font-black text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                        {senior.ctc_offered}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {senior.skills.map((s, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                        {s.skill_name}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/seniors/${senior.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:underline pt-1"
                  >
                    <span>View Public Timeline Journey</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
