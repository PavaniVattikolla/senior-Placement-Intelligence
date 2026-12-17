'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { ResumeUploadSection } from '@/components/resume/ResumeUploadSection';
import { ShieldCheck } from 'lucide-react';

export default function ResumeUploadPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(rawUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar
        userRole={user?.role || 'student'}
        userName={user?.name}
        userEmail={user?.email}
        onLogout={handleLogout}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Resume Parser & Privacy Redactor" />

        <main className="p-6 space-y-6 max-w-4xl mx-auto w-full">
          {/* Privacy Redaction Banner */}
          <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-emerald-200">Automatic PII Privacy Redactor Active</p>
                <p className="text-[11px] text-emerald-400">
                  Your phone numbers, personal emails, and home addresses are automatically masked before any public or comparison rendering.
                </p>
              </div>
            </div>
          </div>

          <ResumeUploadSection
            showFullDetails={true}
            showAiReviewButton={user?.role !== 'senior'}
          />
        </main>
      </div>
    </div>
  );
}
