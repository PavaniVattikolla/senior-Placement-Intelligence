'use client';

import React from 'react';
import Link from 'next/link';
import { Search, ShieldCheck, GraduationCap } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

interface NavbarProps {
  title?: string;
  collegeName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  title = 'Placement Intelligence Platform',
  collegeName = 'Aditya Engineering College (AEC)'
}) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30 transition-colors">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-400">
          <GraduationCap className="w-3.5 h-3.5 text-sky-400" />
          <span>{collegeName}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Light / Dark Mode Toggle Button */}
        <ThemeToggle variant="button" />

        {/* Quick Link to Company Search */}
        <Link
          href="/companies"
          className="hidden sm:flex items-center gap-2 text-xs text-slate-400 hover:text-sky-400 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Search className="w-3.5 h-3.5 text-sky-400" />
          <span>Search Amazon, Microsoft...</span>
        </Link>

        {/* Verification Status Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/60 border border-emerald-800 text-emerald-400 text-[11px] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden md:inline">Verified Alumni System</span>
        </div>
      </div>
    </header>
  );
};
