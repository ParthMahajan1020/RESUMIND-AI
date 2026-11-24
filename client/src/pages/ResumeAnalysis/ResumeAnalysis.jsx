import { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Sparkles,
  Gauge,
  Code2,
  CheckCircle2,
  BrainCircuit,
  Trash2,
  Layers,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import ResumeDropzone from '../../components/resume/ResumeDropzone.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { formatFileSize, getFileExtensionLabel } from '../../utils/formatters.js';
import resumeService from '../../services/resumeService.js';

export const ResumeAnalysis = () => {
  const [resumes, setResumes] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchResumes = useCallback(() => {
    resumeService
      .getHistory()
      .then((data) => {
        if (data && data.success) {
          setResumes(data.resumes || []);
        }
      })
      .catch(() => {
        // Handled
      });
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeleting(true);
      await resumeService.deleteResume(deleteTarget._id);
      setDeleteTarget(null);
      fetchResumes();
    } catch {
      // Handled
    } finally {
      setIsDeleting(false);
    }
  };

  const latestResume = resumes.length > 0 ? resumes[0] : null;

  const analysisPillars = [
    {
      title: 'ATS Compatibility',
      desc: 'Checks parseability, structural headers, standard typography, and layout compliance across leading ATS platforms.',
      icon: Gauge,
    },
    {
      title: 'Resume Quality Score',
      desc: 'Analyzes readability index, action verb density, bullet conciseness, and quantifiable impact phrasing.',
      icon: Sparkles,
    },
    {
      title: 'Skills Detection',
      desc: 'Identifies declared hard technologies, domain methodologies, and categorizes skill cluster balance.',
      icon: Code2,
    },
    {
      title: 'Experience Evaluation',
      desc: 'Evaluates chronological progression, tenure depth, leadership signals, and responsibilities vs achievements.',
      icon: Layers,
    },
    {
      title: 'Targeted Improvements',
      desc: 'Generates line-by-line rewrite suggestions calibrated to target seniority and desired industry positioning.',
      icon: BrainCircuit,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b border-slate-200/80 pb-6">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold w-fit mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Phase 1C Workspace</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Resume Intelligence
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Understand your resume before recruiters do. Upload your document to configure your intelligence baseline.
          </p>
        </div>

        {/* Upload Interface Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Upload New Document
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload in PDF or Word format (up to 10 MB). Your file is securely isolated in your workspace.
              </p>
            </div>

            <ResumeDropzone onUploadSuccess={fetchResumes} />
          </div>

          {/* Active Baseline Status Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase tracking-wider text-xs">
              Active Baseline
            </h3>

            {latestResume ? (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider">
                      Ready For Analysis
                    </span>
                  </div>

                  <p className="text-xs font-bold text-slate-900 truncate">
                    {latestResume.originalName || latestResume.fileName}
                  </p>

                  <div className="text-[11px] text-slate-500 space-y-1">
                    <p>Format: {getFileExtensionLabel(latestResume.fileName)}</p>
                    <p>Size: {formatFileSize(latestResume.fileSize)}</p>
                    <p>Uploaded: {new Date(latestResume.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  <p className="font-semibold text-slate-800">Next Step: Phase 2 AI Audit</p>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    AI diagnostic scoring and parsed ATS benchmarks will unlock automatically in the next phase.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center space-y-2">
                <div className="mx-auto w-8 h-8 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-700">No baseline resume</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Upload a document to set your current active baseline.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Upload History Table / List */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Resume History
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage all versions and documents uploaded to your workspace.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              {resumes.length} {resumes.length === 1 ? 'file' : 'files'}
            </span>
          </div>

          {resumes.length === 0 ? (
            <div className="py-12 text-center border-t border-slate-100">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">
                Your resume journey starts here.
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                Upload your resume to prepare for your first AI-powered analysis.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
                    <th className="py-3 pr-4">Document</th>
                    <th className="py-3 px-4">Format</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {resumes.map((resume) => (
                    <tr key={resume._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <span className="font-semibold text-slate-800 truncate max-w-[220px]" title={resume.originalName}>
                            {resume.originalName || resume.fileName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {getFileExtensionLabel(resume.fileName)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {formatFileSize(resume.fileSize)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(resume.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Uploaded
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(resume)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete resume"
                          aria-label="Delete resume"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Future Analysis Preview Section */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 w-fit mb-2">
                <span>Coming in Phase 2</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                AI Diagnostic Engine Scope
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Preview of the multidimensional diagnostics that will analyze your uploaded resumes.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analysisPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/70 hover:bg-white hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 mb-1">{pillar.title}</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{pillar.desc}</p>
                  </div>

                  <span className="mt-4 text-[10px] font-semibold text-indigo-600 inline-flex items-center gap-1">
                    Scheduled Feature <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Resume"
        message={`Are you sure you want to delete "${deleteTarget?.originalName || deleteTarget?.fileName}"? This will permanently remove the document from your workspace.`}
        confirmText="Delete Resume"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default ResumeAnalysis;
