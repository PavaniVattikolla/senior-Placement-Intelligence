'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { 
  User, Award, BookOpen, ShieldCheck, CheckCircle2, 
  HelpCircle, Calendar, Sparkles, Info 
} from 'lucide-react';

export default function SeniorPublicDetailPage() {
  const params = useParams();
  const router = useRouter();
  const seniorId = params.id;

  const [senior, setSenior] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSenior();
  }, [seniorId]);

  const fetchSenior = async () => {
    try {
      const res = await api.get(`/senior/public/${seniorId}`);
      setSenior(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">Loading Senior Journey...</div>;
  }

  const userJourneys = senior?.journeys || [];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="student" userName="User" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={`${senior?.name || 'Senior'} Placement Journey`} />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          {/* Senior Profile Banner */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border border-sky-900/40 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Verified Placement • {senior?.placement_year}</span>
                </span>
              </div>
              <h1 className="text-3xl font-black text-white tracking-tight">{senior?.name}</h1>
              <p className="text-sm font-semibold text-sky-400 mt-1">{senior?.role} @ {senior?.company_name}</p>
              <p className="text-xs text-slate-400 mt-0.5">{senior?.branch} • Graduation Year {senior?.grad_year}</p>
            </div>

            {senior?.ctc_offered && (
              <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-center">
                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Package Offered</p>
                <p className="text-xl font-black text-emerald-300 mt-0.5">{senior.ctc_offered}</p>
              </div>
            )}
          </div>

          {/* 4-Year Career Journey Timeline */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-sky-400" />
                <span>Year-by-Year Preparation Journey Timeline</span>
              </h3>
              <p className="text-xs text-slate-400">Voluntarily provided progression roadmap</p>
            </div>

            <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-800">
              {[1, 2, 3, 4].map((yearLevel) => {
                const yearData = userJourneys.find((j: any) => j.year_level === yearLevel);

                return (
                  <div key={yearLevel} className="relative pl-10">
                    <div className={`absolute left-0 top-0.5 w-7 h-7 rounded-full border-2 border-slate-900 font-bold text-xs flex items-center justify-center shadow-md ${
                      yearData ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-500'
                    }`}>
                      {yearLevel}
                    </div>

                    {yearData ? (
                      <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-3">
                        <h4 className="text-sm font-bold text-white">Year {yearLevel} Roadmap</h4>

                        {yearData.skills_learned && yearData.skills_learned.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Skills Acquired</p>
                            <div className="flex flex-wrap gap-1">
                              {yearData.skills_learned.map((sk: string, idx: number) => (
                                <span key={idx} className="text-xs px-2.5 py-0.5 rounded bg-slate-900 text-sky-300 border border-slate-800">
                                  {sk}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {yearData.activities && yearData.activities.length > 0 && (
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Activities & Projects</p>
                            <ul className="space-y-1">
                              {yearData.activities.map((act: string, idx: number) => (
                                <li key={idx} className="text-xs text-slate-300 flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                                  <span>{act}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-850/60 text-slate-500 text-xs flex items-center gap-2">
                        <Info className="w-4 h-4 text-slate-600" />
                        <span>No information shared for Year {yearLevel}.</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Placement Interview Experience */}
          {senior?.experience && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                <Award className="w-5 h-5 text-indigo-400" />
                <span>Placement Interview Experience</span>
              </h3>

              <div className="space-y-4">
                {senior.experience.rounds_info && senior.experience.rounds_info.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2">Interview Rounds Breakdown</h4>
                    <div className="space-y-2">
                      {senior.experience.rounds_info.map((r: any, idx: number) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-850">
                          <p className="text-xs font-bold text-white">{r.round}</p>
                          <p className="text-xs text-slate-400 mt-1">{r.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {senior.experience.prep_strategy && (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-850">
                    <h4 className="text-xs font-bold text-sky-400 uppercase tracking-wider mb-1">Preparation Strategy</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{senior.experience.prep_strategy}</p>
                  </div>
                )}

                {senior.experience.difficulties && (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-850">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">Difficulties Faced</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{senior.experience.difficulties}</p>
                  </div>
                )}

                {senior.experience.advice_to_juniors && (
                  <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-900/60">
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">Advice to Juniors</h4>
                    <p className="text-xs text-emerald-200 leading-relaxed">{senior.experience.advice_to_juniors}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
