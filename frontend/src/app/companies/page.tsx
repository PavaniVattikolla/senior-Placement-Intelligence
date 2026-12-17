'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Search, Building2, Users, ArrowRight, ShieldCheck } from 'lucide-react';
import { Company } from '@/types';

function CompaniesSearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanies(query);
  }, [query]);

  const fetchCompanies = async (searchStr: string) => {
    try {
      const res = await api.get('/companies', { params: { search: searchStr } });
      setCompanies(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="student" userName="User" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Company Search & Placement Intelligence" />

        <main className="p-6 space-y-6 max-w-6xl mx-auto w-full">
          {/* Search Bar Header */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border border-sky-900/40 space-y-4">
            <h2 className="text-2xl font-black text-white tracking-tight">Explore Placement Companies</h2>
            <p className="text-xs text-slate-300">
              Find verified senior profiles, skill distributions, and interview round experiences shared by seniors.
            </p>

            <div className="relative max-w-xl">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by company name, technology, or role (e.g. Amazon, AWS, SDE-1)..."
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-950/90 border border-slate-700 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none shadow-lg"
              />
            </div>
          </div>

          {/* Companies Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((comp) => (
              <div
                key={comp.id}
                className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-sky-400 text-base">
                      {comp.name.substring(0, 2)}
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{comp.verified_seniors_count} Verified</span>
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-sky-400 transition-colors">{comp.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{comp.description || `${comp.name} campus placement benchmark data.`}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-850 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-mono">{comp.industry || 'Technology'}</span>
                  <Link
                    href={`/companies/${comp.id}`}
                    className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1"
                  >
                    <span>View Intelligence</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function CompaniesSearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">Loading Companies...</div>}>
      <CompaniesSearchContent />
    </Suspense>
  );
}
