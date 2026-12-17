'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, User, FileText, Sparkles, Building2, 
  Target, BarChart3, Users, BookOpen, Settings, ShieldCheck, 
  LogOut, Award, HelpCircle, AlertTriangle
} from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

interface SidebarProps {
  userRole?: string;
  userName?: string;
  userEmail?: string;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  userRole = 'student',
  userName = 'User',
  userEmail = '',
  onLogout
}) => {
  const pathname = usePathname();

  const studentLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/companies', label: 'Company Search', icon: Building2 },
    { href: '/comparison', label: 'Semantic Comparison', icon: Target },
    { href: '/readiness', label: 'Placement Readiness', icon: BarChart3 },
    { href: '/skill-gaps', label: 'Skill Gap Analysis', icon: AlertTriangle },
    { href: '/recommendations', label: 'AI Recommendations', icon: Sparkles },
    { href: '/similar-seniors', label: 'Seniors Like You', icon: Users },
    { href: '/resume-analysis', label: 'AI Resume Advisor', icon: FileText },
    { href: '/profile', label: 'My Student Profile', icon: User },
    { href: '/resume', label: 'Upload & Parse Resume', icon: BookOpen },
  ];

  const seniorLinks = [
    { href: '/senior-dashboard', label: 'Senior Portal', icon: LayoutDashboard },
    { href: '/senior-profile', label: 'Senior Profile', icon: User },
    { href: '/resume', label: 'Upload & Parse Resume', icon: FileText },
    { href: '/journey', label: '4-Year Career Journey', icon: BookOpen },
    { href: '/experience', label: 'Share Placement Experience', icon: Award },
    { href: '/privacy', label: 'Privacy & Resume Settings', icon: Settings },
  ];

  const adminLinks = [
    { href: '/admin/dashboard', label: 'Admin Analytics', icon: LayoutDashboard },
    { href: '/admin/verification', label: 'Senior Verification Queue', icon: ShieldCheck },
    { href: '/admin/companies', label: 'Manage Companies', icon: Building2 },
    { href: '/admin/users', label: 'Manage Users & Roles', icon: Users },
  ];

  let links = studentLinks;
  if (userRole === 'senior') links = seniorLinks;
  if (userRole === 'admin') links = adminLinks;

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-40">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-sky-500/20">
          SP
        </div>
        <div>
          <h1 className="text-sm font-bold text-white tracking-wide">Placement Intelligence</h1>
          <p className="text-[11px] text-sky-400 font-medium capitalize">{userRole} Portal</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href) && link.href !== '/dashboard');
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Appearance Settings */}
      <div className="px-4 py-3 border-t border-slate-800">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Appearance</p>
        <ThemeToggle variant="segmented" />
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 font-bold text-xs uppercase">
            {userName.substring(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{userName}</p>
            <p className="text-[10px] text-slate-400 truncate">{userEmail}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-md bg-slate-800 hover:bg-red-950/60 hover:text-red-400 text-slate-300 text-xs font-medium transition-colors border border-slate-700 hover:border-red-900"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
