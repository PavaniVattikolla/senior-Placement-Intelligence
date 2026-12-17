'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { 
  User, Plus, Trash2, Save, FileText, CheckCircle2, 
  Code, FolderGit2, Briefcase, GraduationCap 
} from 'lucide-react';
import { StudentProfile as StudentProfileType } from '@/types';
import { ResumeUploadSection } from '@/components/resume/ResumeUploadSection';

export default function StudentProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<StudentProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [gradYear, setGradYear] = useState(2026);
  const [cgpa, setCgpa] = useState<number | ''>('');
  const [targetRole, setTargetRole] = useState('');
  const [targetCompaniesStr, setTargetCompaniesStr] = useState('');
  const [bio, setBio] = useState('');

  // Skill Add state
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCat, setNewSkillCat] = useState('Language');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');

  // Project Add state
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projTechs, setProjTechs] = useState('');
  const [projGithub, setProjGithub] = useState('');

  // Internship Add state
  const [internOrg, setInternOrg] = useState('');
  const [internRole, setInternRole] = useState('');
  const [internDur, setInternDur] = useState(3);
  const [internDesc, setInternDesc] = useState('');

  useEffect(() => {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(rawUser));
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/student/profile');
      const data: StudentProfileType = res.data;
      setProfile(data);

      setName(data.name || '');
      setBranch(data.branch || 'Computer Science');
      setGradYear(data.grad_year || 2026);
      setCgpa(data.cgpa || '');
      setTargetRole(data.target_role || 'SDE-1');
      setTargetCompaniesStr((data.target_companies || []).join(', '));
      setBio(data.bio || '');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    try {
      const targetComps = targetCompaniesStr.split(',').map((s) => s.trim()).filter(Boolean);
      await api.put('/student/profile', {
        name,
        branch,
        grad_year: Number(gradYear),
        cgpa: cgpa ? Number(cgpa) : null,
        target_role: targetRole,
        target_companies: targetComps,
        bio
      });
      setMsg('Profile basic details updated successfully!');
      fetchProfile();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    try {
      await api.post('/student/skills', {
        skill_name: newSkillName.trim(),
        category: newSkillCat,
        proficiency_level: newSkillLevel
      });
      setNewSkillName('');
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSkill = async (id: number) => {
    try {
      await api.delete(`/student/skills/${id}`);
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    try {
      const techs = projTechs.split(',').map((t) => t.trim()).filter(Boolean);
      await api.post('/student/projects', {
        title: projTitle.trim(),
        description: projDesc.trim(),
        technologies: techs,
        github_url: projGithub.trim(),
        project_type: 'Personal'
      });
      setProjTitle(''); setProjDesc(''); setProjTechs(''); setProjGithub('');
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (id: number) => {
    try {
      await api.delete(`/student/projects/${id}`);
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!internOrg.trim()) return;
    try {
      await api.post('/student/internships', {
        organization: internOrg.trim(),
        role: internRole.trim(),
        duration_months: Number(internDur),
        description: internDesc.trim()
      });
      setInternOrg(''); setInternRole(''); setInternDesc('');
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteInternship = async (id: number) => {
    try {
      await api.delete(`/student/internships/${id}`);
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar userRole="student" userName={user?.name} userEmail={user?.email} onLogout={() => router.push('/login')} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="My Student Profile" />

        <main className="p-6 space-y-8 max-w-5xl mx-auto w-full">
          {msg && (
            <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{msg}</span>
            </div>
          )}

          {/* Section 1: Basic Information */}
          <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">Basic Information</h3>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Profile'}</span>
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

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">CGPA (Optional)</label>
                <input
                  type="number"
                  step="0.01"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 8.5"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Role</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. SDE-1, Cloud Engineer"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Companies (Comma separated)</label>
                <input
                  type="text"
                  value={targetCompaniesStr}
                  onChange={(e) => setTargetCompaniesStr(e.target.value)}
                  placeholder="Amazon, Microsoft, Google"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Professional Bio</label>
              <textarea
                value={bio}
                rows={2}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief technical bio..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
            </div>
          </form>

          {/* Section 2: Technical Skills */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Code className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold text-white">Technical & Soft Skills</h3>
            </div>

            {/* Existing Skills Badges */}
            <div className="flex flex-wrap gap-2">
              {profile?.skills.map((s) => (
                <div key={s.id} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <span className="font-semibold text-sky-400">{s.skill_name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({s.category})</span>
                  <button onClick={() => handleDeleteSkill(s.id)} className="text-slate-500 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Skill Form */}
            <form onSubmit={handleAddSkill} className="flex flex-col sm:flex-row gap-2 pt-2">
              <input
                type="text"
                required
                placeholder="New Skill e.g. AWS, React"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              />
              <select
                value={newSkillCat}
                onChange={(e) => setNewSkillCat(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
              >
                <option value="Language">Language</option>
                <option value="Framework">Framework</option>
                <option value="Database">Database</option>
                <option value="Cloud">Cloud</option>
                <option value="Tool">Tool</option>
                <option value="SoftSkill">SoftSkill</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Skill</span>
              </button>
            </form>
          </div>

          {/* Section 3: Projects */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <FolderGit2 className="w-5 h-5 text-purple-400" />
              <h3 className="text-base font-bold text-white">Technical Projects</h3>
            </div>

            <div className="space-y-3">
              {profile?.projects.map((p) => (
                <div key={p.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-white">{p.title}</h4>
                    <p className="text-xs text-slate-400 mt-1">{p.description}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {p.technologies.map((t, idx) => (
                        <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => handleDeleteProject(p.id)} className="text-slate-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Project Form */}
            <form onSubmit={handleAddProject} className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-3">
              <p className="text-xs font-bold text-slate-300">Add New Project</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Project Title"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Technologies (comma separated e.g. React, Python)"
                  value={projTechs}
                  onChange={(e) => setProjTechs(e.target.value)}
                  className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                />
              </div>
              <textarea
                required
                placeholder="Detailed project description & achievements..."
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
              />
              <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl flex items-center gap-1">
                <Plus className="w-4 h-4" />
                <span>Save Project</span>
              </button>
            </form>
          </div>

          {/* Section 4: Resume Upload & Management */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <FileText className="w-5 h-5 text-sky-400" />
              <h3 className="text-base font-bold text-white">Resume Upload & Parser</h3>
            </div>
            <ResumeUploadSection showFullDetails={false} onUploadSuccess={fetchProfile} />
          </div>
        </main>
      </div>
    </div>
  );
}
