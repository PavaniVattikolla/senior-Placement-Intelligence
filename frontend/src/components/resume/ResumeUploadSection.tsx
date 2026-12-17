'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  Upload, Trash2, CheckCircle2, Sparkles, AlertCircle,
  FileCheck, Download, History, ShieldCheck, Eye
} from 'lucide-react';

interface ResumeUploadSectionProps {
  showFullDetails?: boolean;
  showAiReviewButton?: boolean;
  onUploadSuccess?: () => void;
}

export const ResumeUploadSection: React.FC<ResumeUploadSectionProps> = ({
  showFullDetails = true,
  showAiReviewButton = true,
  onUploadSuccess
}) => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [resumeData, setResumeData] = useState<any>(null);
  const [versions, setVersions] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchResumeAndVersions();
  }, []);

  const fetchResumeAndVersions = async () => {
    try {
      const [meRes, verRes] = await Promise.all([
        api.get('/resumes/me'),
        api.get('/resumes/versions')
      ]);
      setResumeData(meRes.data.has_resume ? meRes.data : null);
      setVersions(Array.isArray(verRes.data) ? verRes.data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const uploadFile = async (file: File) => {
    setError('');
    setSuccessMsg('');
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/resumes/upload', formData);
      setSuccessMsg(
        `Resume "${file.name}" (v${res.data.version_number}) uploaded and parsed! ${res.data.parsed_skills_count} skills extracted.`
      );
      await fetchResumeAndVersions();
      if (onUploadSuccess) onUploadSuccess();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          'Failed to parse resume. Please ensure the file is a valid PDF or DOCX under 10MB.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDeleteResume = async () => {
    if (!confirm('Are you sure you want to remove your active resume?')) return;
    setError('');
    setSuccessMsg('');
    try {
      await api.delete('/resumes/me');
      setResumeData(null);
      setSuccessMsg('Active resume removed successfully.');
      await fetchResumeAndVersions();
      if (onUploadSuccess) onUploadSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete resume.');
    }
  };

  const handleActivateVersion = async (versionId: number) => {
    setError('');
    setSuccessMsg('');
    try {
      const res = await api.post(`/resumes/versions/${versionId}/activate`);
      setSuccessMsg(res.data.message || 'Active resume version updated.');
      await fetchResumeAndVersions();
      if (onUploadSuccess) onUploadSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not switch resume version.');
    }
  };

  const handleDownloadVersion = async (versionId: number, fileName: string) => {
    try {
      const res = await api.get(`/resumes/download/${versionId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to download resume file.');
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div role="status" className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Drag & Drop + Button Upload Card */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`p-8 rounded-3xl bg-slate-900 border-2 border-dashed text-center space-y-4 transition-all ${
          dragActive ? 'border-sky-500 bg-sky-950/20' : 'border-slate-800'
        }`}
      >
        <div className="w-14 h-14 rounded-2xl bg-sky-950 border border-sky-800 flex items-center justify-center text-sky-400 mx-auto">
          <Upload className="w-7 h-7" />
        </div>

        <div>
          <h3 className="text-lg font-bold text-white">
            {resumeData ? 'Replace or Upload New Resume Version' : 'Upload Your Resume (PDF / DOCX)'}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Drag and drop your file here, or click the button below. Supports PDF and DOCX up to 10MB with automatic PII masking.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.doc"
          disabled={uploading}
          onChange={handleFileChange}
          aria-label="Upload resume file"
          className="hidden"
        />

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-all shadow-lg shadow-sky-600/30 flex items-center gap-2 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Parsing & Masking PII...' : (resumeData ? 'Upload New Version' : 'Choose PDF / DOCX File')}</span>
          </button>

          {!showFullDetails && (
            <button
              type="button"
              onClick={() => router.push('/resume')}
              className="px-4 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-xs transition-colors"
            >
              Open Full Resume Manager
            </button>
          )}
        </div>
      </div>

      {/* Active Resume Summary */}
      {resumeData && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <FileCheck className="w-6 h-6 text-sky-400 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-white">{resumeData.file_name}</h4>
                <p className="text-[11px] text-slate-400">
                  Uploaded {new Date(resumeData.uploaded_at).toLocaleDateString()} • {resumeData.word_count} words • {(resumeData.all_skills || []).length} skills detected
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {showAiReviewButton && (
                <button
                  type="button"
                  onClick={() => router.push('/resume-analysis')}
                  className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Resume Review</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleDeleteResume}
                aria-label="Delete active resume"
                className="px-3 py-2 rounded-lg bg-slate-950 hover:bg-red-950 text-slate-400 hover:text-red-400 border border-slate-800 text-xs font-semibold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {/* Categorized Skills */}
          {showFullDetails && (
            <div>
              <p className="text-xs font-bold text-slate-300 mb-3">Extracted Skills Taxonomy</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(resumeData.parsed_skills || {}).map(([category, skills]: [string, any]) =>
                  skills.length > 0 && (
                    <div key={category} className="p-3 rounded-xl bg-slate-950 border border-slate-850">
                      <p className="text-[10px] font-bold text-sky-400 uppercase tracking-wider mb-2">{category}</p>
                      <div className="flex flex-wrap gap-1">
                        {skills.map((sk: string, idx: number) => (
                          <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-200 border border-slate-800">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* PII-Masked Preview */}
          {showFullDetails && resumeData.redacted_preview && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                <span>PII-Masked Public Preview (Phone, Email & Address Redacted)</span>
              </p>
              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300 whitespace-pre-wrap font-mono max-h-56 overflow-y-auto">
                {resumeData.redacted_preview}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Resume Versions History */}
      {showFullDetails && versions.length > 0 && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <History className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Resume Version History ({versions.length})</h3>
          </div>

          <div className="space-y-2">
            {versions.map((v) => (
              <div
                key={v.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-indigo-400 text-[11px] font-bold">
                    v{v.version_number}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">{v.file_name}</p>
                    <p className="text-[10px] text-slate-400">{new Date(v.uploaded_at).toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {v.is_active ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-400 text-[11px] font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleActivateVersion(v.id)}
                      className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-semibold"
                    >
                      Set Active
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDownloadVersion(v.id, v.file_name)}
                    className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-400 text-[11px] font-semibold flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
