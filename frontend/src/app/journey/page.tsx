'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { BookOpen, Plus, Save, Trash2, CheckCircle2 } from 'lucide-react';
import { SeniorJourneyYear } from '@/types';

export default function CareerJourneyPage() {
  const router = useRouter();
  const [journeys, setJourneys] = useState<SeniorJourneyYear[]>([
    { year_level: 1, skills_learned: ['C', 'Python'], activities: ['Basic Programming'], milestones: [] },
    { year_level: 2, skills_learned: ['DSA', 'SQL'], activities: ['Web Projects'], milestones: [] },
    { year_level: 3, skills_learned: ['React', 'System Design'], activities: ['Internship'], milestones: [] },
    { year_level: 4, skills_learned: ['Placement Prep'], activities: ['Interviews'], milestones: [] },
  ]);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchJourney();
  }, []);

  const fetchJourney = async () => {
    try {
      const res = await api.get('/senior/profile');
      if (res.data.journeys && res.data.journeys.length > 0) {
        setJourneys(res.data.journeys);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSkillsChange = (year: number, text: string) => {
    const arr = text.split(',').map((s) => s.trim()).filter(Boolean);
    setJourneys((prev) =>
      prev.map((j) => (j.year_level === year ? { ...j, skills_learned: arr } : j))
    );
  };

  const handleActivitiesChange = (year: number, text: string) => {
    const arr = text.split('\n').map((s) => s.trim()).filter(Boolean);
    setJourneys((prev) =>
      prev.map((j) => (j.year_level === year ? { ...j, activities: arr } : j))
    );
  };

  const handleSaveJourney = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      await api.post('/senior/journey', journeys);
      setMsg('4-Year Career Journey timeline updated successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="senior" userName="Senior" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="4-Year Preparation Journey Timeline" />

        <main className="p-6 space-y-6 max-w-4xl mx-auto w-full">
          {msg && (
            <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{msg}</span>
            </div>
          )}

          <form onSubmit={handleSaveJourney} className="space-y-6">
            <div className="flex justify-between items-center bg-slate-900 p-4 rounded-2xl border border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white">Year-by-Year Career Roadmap</h3>
                <p className="text-xs text-slate-400">Guide juniors on what you focused on during each college year</p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-sky-600/30"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Roadmap'}</span>
              </button>
            </div>

            <div className="space-y-4">
              {[1, 2, 3, 4].map((yearNum) => {
                const yearData = journeys.find((j) => j.year_level === yearNum) || {
                  year_level: yearNum,
                  skills_learned: [],
                  activities: [],
                  milestones: []
                };

                return (
                  <div key={yearNum} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
                      <div className="w-7 h-7 rounded-full bg-sky-600 text-white font-bold text-xs flex items-center justify-center">
                        {yearNum}
                      </div>
                      <h4 className="text-sm font-bold text-white">Year {yearNum} Focus Area</h4>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Skills Learned (Comma separated)</label>
                      <input
                        type="text"
                        value={yearData.skills_learned.join(', ')}
                        onChange={(e) => handleSkillsChange(yearNum, e.target.value)}
                        placeholder="e.g. C, Python, Basic Data Structures"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Activities, Courses & Projects (One per line)</label>
                      <textarea
                        rows={2}
                        value={yearData.activities.join('\n')}
                        onChange={(e) => handleActivitiesChange(yearNum, e.target.value)}
                        placeholder="Mini projects, Coding clubs, Certifications..."
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
