'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Settings, ShieldCheck, Save, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { PrivacySettings } from '@/types';

export default function PrivacySettingsPage() {
  const router = useRouter();
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    show_cgpa: false,
    show_package: true,
    show_resume: true,
    show_contact: false
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchPrivacy();
  }, []);

  const fetchPrivacy = async () => {
    try {
      const res = await api.get('/senior/profile');
      if (res.data.privacy_settings) {
        setPrivacy(res.data.privacy_settings);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavePrivacy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      const res = await api.get('/senior/profile');
      const cur = res.data;
      await api.put('/senior/profile', {
        name: cur.name,
        branch: cur.branch,
        grad_year: cur.grad_year,
        company_name: cur.company_name,
        role: cur.role,
        placement_year: cur.placement_year,
        ctc_offered: cur.ctc_offered,
        cgpa: cur.cgpa,
        privacy_settings: privacy
      });
      setMsg('Privacy visibility settings saved successfully!');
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
        <Navbar title="Privacy Controls & Visibility Settings" />

        <main className="p-6 space-y-6 max-w-4xl mx-auto w-full">
          <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <p className="font-bold text-emerald-200">Strict Privacy Enforcement</p>
              <p className="text-[11px] text-emerald-400">You retain 100% control over which attributes are visible to students and juniors.</p>
            </div>
          </div>

          {msg && (
            <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{msg}</span>
            </div>
          )}

          <form onSubmit={handleSavePrivacy} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-400" />
                <span>Attribute Visibility Toggles</span>
              </h3>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-850">
                <div>
                  <h4 className="text-xs font-bold text-white">Display Package Offered (CTC)</h4>
                  <p className="text-[11px] text-slate-400">Allow students to see your package details (e.g. 28 LPA).</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPrivacy({ ...privacy, show_package: !privacy.show_package })}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    privacy.show_package ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {privacy.show_package ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{privacy.show_package ? 'Publicly Visible' : 'Hidden'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-850">
                <div>
                  <h4 className="text-xs font-bold text-white">Display CGPA</h4>
                  <p className="text-[11px] text-slate-400">Allow students to see your academic CGPA score.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPrivacy({ ...privacy, show_cgpa: !privacy.show_cgpa })}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    privacy.show_cgpa ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {privacy.show_cgpa ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{privacy.show_cgpa ? 'Publicly Visible' : 'Hidden'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-850">
                <div>
                  <h4 className="text-xs font-bold text-white">Allow Public Resume Viewing</h4>
                  <p className="text-[11px] text-slate-400">Allow juniors to view your PII-masked PDF resume.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPrivacy({ ...privacy, show_resume: !privacy.show_resume })}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    privacy.show_resume ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {privacy.show_resume ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{privacy.show_resume ? 'Publicly Visible' : 'Hidden'}</span>
                </button>
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
