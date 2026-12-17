'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Award, Plus, Trash2, Save, CheckCircle2 } from 'lucide-react';

export default function PlacementExperiencePage() {
  const router = useRouter();
  const [rounds, setRounds] = useState<{ round: string; description: string }[]>([
    { round: 'Online Assessment (OA)', description: '2 LeetCode Medium Coding questions + 20 Aptitude/CS MCQs' }
  ]);
  const [prepStrategy, setPrepStrategy] = useState('');
  const [difficulties, setDifficulties] = useState('');
  const [adviceToJuniors, setAdviceToJuniors] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchExperience();
  }, []);

  const fetchExperience = async () => {
    try {
      const res = await api.get('/senior/profile');
      if (res.data.experience) {
        setRounds(res.data.experience.rounds_info || []);
        setPrepStrategy(res.data.experience.prep_strategy || '');
        setDifficulties(res.data.experience.difficulties || '');
        setAdviceToJuniors(res.data.experience.advice_to_juniors || '');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddRound = () => {
    setRounds([...rounds, { round: `Round ${rounds.length + 1}`, description: '' }]);
  };

  const handleRemoveRound = (idx: number) => {
    setRounds(rounds.filter((_, i) => i !== idx));
  };

  const handleSaveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      await api.post('/senior/experience', {
        rounds_info: rounds,
        prep_strategy: prepStrategy,
        difficulties,
        advice_to_juniors: adviceToJuniors
      });
      setMsg('Placement interview experience shared successfully!');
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
        <Navbar title="Share Placement & Interview Experience" />

        <main className="p-6 space-y-6 max-w-4xl mx-auto w-full">
          {msg && (
            <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{msg}</span>
            </div>
          )}

          <form onSubmit={handleSaveExp} className="space-y-6">
            <div className="flex justify-between items-center bg-slate-900 p-4 rounded-2xl border border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-400" />
                  <span>Interview & Preparation Guidance</span>
                </h3>
                <p className="text-xs text-slate-400">Voluntarily provide insights on rounds, difficulty & preparation strategies</p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-purple-600/30"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Share Experience'}</span>
              </button>
            </div>

            {/* Rounds List */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-white">Interview Rounds Breakdown</h4>
                <button
                  type="button"
                  onClick={handleAddRound}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-sky-400 border border-slate-800 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Round</span>
                </button>
              </div>

              <div className="space-y-3">
                {rounds.map((r, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-2">
                    <div className="flex justify-between items-center">
                      <input
                        type="text"
                        required
                        value={r.round}
                        onChange={(e) => {
                          const updated = [...rounds];
                          updated[idx].round = e.target.value;
                          setRounds(updated);
                        }}
                        placeholder="Round Title e.g. Technical Round 1"
                        className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold text-white w-full max-w-xs"
                      />
                      <button type="button" onClick={() => handleRemoveRound(idx)} className="text-slate-500 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={r.description}
                      onChange={(e) => {
                        const updated = [...rounds];
                        updated[idx].description = e.target.value;
                        setRounds(updated);
                      }}
                      placeholder="Topics covered, coding questions asked, time limits..."
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Preparation Strategy & Advice */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Preparation Strategy & Resources</label>
                <textarea
                  rows={3}
                  value={prepStrategy}
                  onChange={(e) => setPrepStrategy(e.target.value)}
                  placeholder="LeetCode problem count, core subjects revised, STAR behavioral preparation..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Difficulties & Obstacles Encountered</label>
                <textarea
                  rows={2}
                  value={difficulties}
                  onChange={(e) => setDifficulties(e.target.value)}
                  placeholder="Challenges during coding OA or system design interviews..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">General Advice to Juniors</label>
                <textarea
                  rows={3}
                  value={adviceToJuniors}
                  onChange={(e) => setAdviceToJuniors(e.target.value)}
                  placeholder="Key recommendations for 1st, 2nd, 3rd, and 4th year juniors..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
