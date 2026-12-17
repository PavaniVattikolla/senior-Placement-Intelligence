'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Users, UserCheck, UserX, Shield } from 'lucide-react';

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (userId: number) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-active`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="admin" userName="Admin" onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Platform User Management & RBAC Controls" />

        <main className="p-6 space-y-6 max-w-5xl mx-auto w-full">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              <span>Registered Platform Users ({users.length})</span>
            </h3>

            <div className="space-y-3">
              {users.map((u) => (
                <div key={u.id} className="p-4 rounded-xl bg-slate-950 border border-slate-850 flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{u.name}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        u.role === 'admin' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                        u.role === 'senior' ? 'bg-indigo-950 text-indigo-400 border border-indigo-800' :
                        'bg-sky-950 text-sky-400 border border-sky-800'
                      }`}>
                        {u.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{u.email}</p>
                  </div>

                  {u.role !== 'admin' && (
                    <button
                      onClick={() => toggleStatus(u.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        u.is_active
                          ? 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-red-950 hover:text-red-400'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      }`}
                    >
                      {u.is_active ? 'Deactivate Account' : 'Reactivate Account'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
