'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Building2, Plus, ShieldCheck, Search } from 'lucide-react';
import { Company } from '@/types';

export default function AdminCompaniesPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/companies');
      setCompanies(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="admin" userName="Admin" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Manage Placement Companies" />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-sky-400" />
                <span>Registered Placement Companies ({companies.length})</span>
              </h3>
            </div>

            <div className="space-y-3">
              {companies.map((comp) => (
                <div key={comp.id} className="p-4 rounded-xl bg-slate-950 border border-slate-850 flex justify-between items-center">
                  <div>
                    <h4 className="text-sm font-bold text-white">{comp.name}</h4>
                    <p className="text-xs text-slate-400">{comp.industry || 'Technology'}</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400">
                    {comp.verified_seniors_count} Verified Profiles
                  </span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
