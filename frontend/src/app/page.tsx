'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Building2, Sparkles, Target, ShieldCheck, ArrowRight, 
  BarChart3, Users, FileText, CheckCircle2, Award, Zap 
} from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-sky-500 selection:text-white">
      {/* Navbar */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-mx-auto px-6 h-16 flex items-center justify-between mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-sky-500/20">
              SP
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white">Senior Placement Intelligence</span>
              <span className="hidden sm:inline-block text-xs text-sky-400 font-medium ml-2 px-2 py-0.5 rounded bg-sky-950 border border-sky-800">College Platform</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle variant="button" />
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-300 hover:text-white transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white px-5 py-2 rounded-xl shadow-lg shadow-sky-600/30 transition-all flex items-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-sky-400 text-xs font-semibold mb-8 animate-pulse">
          <Sparkles className="w-4 h-4 text-sky-400" />
          <span>AI-Powered Career Intelligence & Senior Resume Benchmarking</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight max-w-4xl leading-tight">
          Learn from Successful Seniors. <br />
          <span className="bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Bridge Skill Gaps with Semantic AI.
          </span>
        </h1>

        <p className="mt-6 text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed">
          Search target companies, analyze verified senior placement journeys, perform semantic resume comparisons, and receive explainable placement readiness scores.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-base shadow-xl shadow-sky-600/30 transition-all flex items-center justify-center gap-2"
          >
            <span>Register with College Email</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-base transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Explore Demo Data</span>
          </Link>
        </div>

        {/* Feature Pill Highlights */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-left">
            <Building2 className="w-6 h-6 text-sky-400 mb-2" />
            <h4 className="font-bold text-white text-sm">Company Intelligence</h4>
            <p className="text-xs text-slate-400 mt-1">Aggregated statistics from verified senior profiles.</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-left">
            <Target className="w-6 h-6 text-indigo-400 mb-2" />
            <h4 className="font-bold text-white text-sm">Semantic Match</h4>
            <p className="text-xs text-slate-400 mt-1">Compare your resume against placed alumni.</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-left">
            <BarChart3 className="w-6 h-6 text-purple-400 mb-2" />
            <h4 className="font-bold text-white text-sm">Skill Gap Priority</h4>
            <p className="text-xs text-slate-400 mt-1">Identify High/Medium/Low missing competencies.</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-left">
            <ShieldCheck className="w-6 h-6 text-emerald-400 mb-2" />
            <h4 className="font-bold text-white text-sm">Privacy Masked</h4>
            <p className="text-xs text-slate-400 mt-1">Automatic redaction of phone & personal email.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 py-8 px-6 text-center text-xs text-slate-500">
        <p>© 2026 Senior Placement Intelligence & Career Guidance System. Built for Final Year Project Demonstration.</p>
      </footer>
    </div>
  );
}
