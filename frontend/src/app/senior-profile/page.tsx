'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { User, Save, CheckCircle2, FileText } from 'lucide-react';
import { SeniorProfile as SeniorProfileType } from '@/types';
import { ResumeUploadSection } from '@/components/resume/ResumeUploadSection';

export default function SeniorProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<SeniorProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [gradYear, setGradYear] = useState(2025);
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [placementYear, setPlacementYear] = useState(2025);
  const [ctcOffered, setCtcOffered] = useState('');
  const [cgpa, setCgpa] = useState<number | ''>('');

  useEffect(() => {
    fetchSeniorProfile();
  }, []);

  const fetchSeniorProfile = async () => {
    try {
      const res = await api.get('/senior/profile');
      const data: SeniorProfileType = res.data;
      setProfile(data);

      setName(data.name || '');
      setBranch(data.branch || 'Computer Science');
      setGradYear(data.grad_year || 2025);
      setCompanyName(data.company_name || '');
      setRole(data.role || '');
      setPlacementYear(data.placement_year || 2025);
      setCtcOffered(data.ctc_offered || '');
      setCgpa(data.cgpa || '');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      await api.put('/senior/profile', {
        name,
        branch,
        grad_year: Number(gradYear),
        company_name: companyName,
        role,
        placement_year: Number(placementYear),
        ctc_offered: ctcOffered || null,
        cgpa: cgpa ? Number(cgpa) : null
      });
      setMsg('Senior profile updated successfully!');
      fetchSeniorProfile();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="senior" userName={name} onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Senior Profile Management" />

        <main className="p-6 space-y-6 max-w-4xl mx-auto w-full">
          {msg && (
            <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{msg}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-400" />
                <span>Alumni & Placement Information</span>
              </h3>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Update Senior Profile'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Company Placed At</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role / Designation</label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. SDE-1"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Package Offered (Optional)</label>
                <input
                  type="text"
                  value={ctcOffered}
                  onChange={(e) => setCtcOffered(e.target.value)}
                  placeholder="e.g. 28 LPA"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Branch</label>
                <input
                  type="text"
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Graduation Year</label>
                <input
                  type="number"
                  required
                  value={gradYear}
                  onChange={(e) => setGradYear(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>
            </div>
          </form>

          {/* Senior Resume Upload */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <FileText className="w-5 h-5 text-sky-400" />
              <h3 className="text-base font-bold text-white">Alumni Resume (Auto PII-Masked)</h3>
            </div>
            <ResumeUploadSection showFullDetails={false} showAiReviewButton={false} />
          </div>
        </main>
      </div>
    </div>
  );
}
