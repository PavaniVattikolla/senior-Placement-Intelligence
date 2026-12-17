'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { 
  Building2, ShieldCheck, User, BookOpen, Award, 
  Settings, ArrowRight, CheckCircle2, FileText 
} from 'lucide-react';
import { SeniorProfile } from '@/types';

export default function SeniorDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<SeniorProfile | null>(null);

  useEffect(() => {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
      router.push('/login');
      return;
    }
    const pUser = JSON.parse(rawUser);
    setUser(pUser);
    fetchSeniorProfile();
  }, []);

  const fetchSeniorProfile = async () => {
    try {
      const res = await api.get('/senior/profile');
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const isVerified = profile?.verification_status === 'VERIFIED';

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="senior" userName={profile?.name || user?.name} userEmail={user?.email} onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Senior & Alumni Placement Portal" />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          {/* Welcome Banner & Verification Status */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border border-indigo-900/40 space-y-3">
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                isVerified 
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                  : 'bg-amber-950 text-amber-400 border border-amber-800'
              }`}>
                <ShieldCheck className="w-4 h-4" />
                <span>Verification Status: {profile?.verification_status || 'PENDING'}</span>
              </span>
            </div>

            <h1 className="text-3xl font-black text-white tracking-tight">Welcome, {profile?.name || 'Alumnus'} 👋</h1>
            <p className="text-sm font-semibold text-indigo-300">{profile?.role} @ {profile?.company_name}</p>
            <p className="text-xs text-slate-400">Share your placement experience & 4-year preparation roadmap to guide college juniors.</p>
          </div>

          {/* Senior Portal Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            <Link
              href="/senior-profile"
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-3"
            >
              <User className="w-8 h-8 text-indigo-400" />
              <h3 className="font-bold text-white text-sm">Senior Profile</h3>
              <p className="text-xs text-slate-400">Update company, role, package & CGPA.</p>
            </Link>

            <Link
              href="/resume"
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-3"
            >
              <FileText className="w-8 h-8 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">Upload Resume</h3>
              <p className="text-xs text-slate-400">Upload PDF/DOCX with automatic PII masking.</p>
            </Link>

            <Link
              href="/journey"
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-3"
            >
              <BookOpen className="w-8 h-8 text-sky-400" />
              <h3 className="font-bold text-white text-sm">4-Year Journey</h3>
              <p className="text-xs text-slate-400">Add year-by-year skills and activities timeline.</p>
            </Link>

            <Link
              href="/experience"
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-3"
            >
              <Award className="w-8 h-8 text-purple-400" />
              <h3 className="font-bold text-white text-sm">Placement Experience</h3>
              <p className="text-xs text-slate-400">Share interview rounds, prep strategy & advice.</p>
            </Link>

            <Link
              href="/privacy"
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-3"
            >
              <Settings className="w-8 h-8 text-emerald-400" />
              <h3 className="font-bold text-white text-sm">Privacy Controls</h3>
              <p className="text-xs text-slate-400">Toggle public visibility for CGPA & package.</p>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
