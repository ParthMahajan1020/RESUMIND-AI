import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  Gauge,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Download,
  Loader2,
  Check,
  Copy,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import ResumeDropzone from '../../components/resume/ResumeDropzone.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { formatFileSize, getFileExtensionLabel } from '../../utils/formatters.js';
import resumeService from '../../services/resumeService.js';
import analysisService from '../../services/analysisService.js';

export const ResumeAnalysis = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'skills' | 'sections' | 'suggestions'

  const fetchResumes = async () => {
    try {
      const data = await resumeService.getHistory();
      if (data && data.success) {
        setResumes(data.resumes || []);
        setSelectedResumeId((prev) => prev || (data.resumes && data.resumes.length > 0 ? data.resumes[0]._id : null));
      }
    } catch {
      // Handled silently
    }
  };

  useEffect(() => {
    let isMounted = true;
    resumeService
      .getHistory()
      .then((data) => {
        if (isMounted && data && data.success) {
          setResumes(data.resumes || []);
          setSelectedResumeId((prev) => prev || (data.resumes && data.resumes.length > 0 ? data.resumes[0]._id : null));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // Load existing analysis for selected resume if available
  useEffect(() => {
    let isMounted = true;
    if (!selectedResumeId) {
      Promise.resolve().then(() => {
        if (isMounted) setAnalysis(null);
      });
      return () => {
        isMounted = false;
      };
    }

    analysisService
      .getResumeAnalysis(selectedResumeId)
      .then((res) => {
        if (isMounted && res.success && res.analysis) {
          setAnalysis(res.analysis);
        }
      })
      .catch(() => {
        if (isMounted) {
          setAnalysis(null);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedResumeId]);

  const handleRunAnalysis = async (resumeId) => {
    const targetId = resumeId || selectedResumeId;
    if (!targetId) return;

    try {
      setIsAnalyzing(true);
      setAnalysisError(null);
      const res = await analysisService.analyzeResume(targetId);
      if (res.success && res.analysis) {
        setAnalysis(res.analysis);
        fetchResumes();
      }
    } catch (err) {
      setAnalysisError(
        err.response?.data?.message || 'Failed to complete AI analysis. Please check your document text.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownload = async (resume) => {
    try {
      await resumeService.downloadResume(resume._id, resume.originalName || resume.fileName);
    } catch {
      alert('Failed to download resume file.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeleting(true);
      await resumeService.deleteResume(deleteTarget._id);
      if (selectedResumeId === deleteTarget._id) {
        setSelectedResumeId(null);
        setAnalysis(null);
      }
      setDeleteTarget(null);
      fetchResumes();
    } catch {
      // Handled
    } finally {
      setIsDeleting(false);
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const selectedResume = resumes.find((r) => r._id === selectedResumeId) || resumes[0];

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getScoreProgressColor = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b border-slate-200/80 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold w-fit mb-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Phase 2: AI Intelligence Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Resume Intelligence & ATS Audit
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Real-time deep analysis powered by Google Gemini. Discover your ATS compatibility, quantifiable impact, and concrete rewrite suggestions.
            </p>
          </div>

          {selectedResume && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleDownload(selectedResume)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs cursor-pointer transition-colors"
                title="Download original file"
              >
                <Download className="w-4 h-4 text-slate-500" />
                <span>Download</span>
              </button>

              <button
                type="button"
                onClick={() => handleRunAnalysis(selectedResume._id)}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{analysis ? 'Re-Analyze Resume' : 'Analyze Resume'}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Upload & Document Selector Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Upload Resume Document
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  PDF or Word (up to 10 MB). Text content is automatically extracted upon upload.
                </p>
              </div>
            </div>
            <ResumeDropzone onUploadSuccess={fetchResumes} />
          </div>

          {/* Active Document Selector */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Selected Document
            </h3>

            {resumes.length > 0 ? (
              <div className="space-y-3">
                <select
                  value={selectedResumeId || ''}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {resumes.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.originalName || r.fileName} ({formatFileSize(r.fileSize)})
                    </option>
                  ))}
                </select>

                {selectedResume && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Extraction Status:</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          selectedResume.processingStatus === 'PROCESSED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : selectedResume.processingStatus === 'FAILED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {selectedResume.processingStatus || 'PROCESSED'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-500">
                      <span>Word Count:</span>
                      <span className="font-semibold text-slate-800">
                        {selectedResume.wordCount || 0} words
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-500">
                      <span>Uploaded Date:</span>
                      <span className="text-slate-700">
                        {new Date(selectedResume.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {selectedResume.extractionWarning && (
                      <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-start gap-1.5 mt-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>{selectedResume.extractionWarning}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No resumes uploaded yet.</p>
            )}
          </div>
        </div>

        {/* Analysis Error Message */}
        {analysisError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold">Analysis Could Not Complete</p>
              <p className="text-xs mt-0.5">{analysisError}</p>
            </div>
          </div>
        )}

        {/* AI Analysis Results View */}
        {analysis ? (
          <div className="space-y-6">
            {/* Cross-Module Workflow Bridge */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  ATS Audit Complete ({analysis.overallScore}% overall score). Test this resume against realistic 6-second recruiter scans.
                </span>
              </div>
              <Link
                to="/recruiter-simulator"
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs flex items-center gap-1.5 self-end sm:self-auto shrink-0 transition-all cursor-pointer"
              >
                <span>Simulate Recruiter</span>
                <TrendingUp className="w-3.5 h-3.5" />
              </Link>
            </div>
            {/* Top Score Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Overall Score */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Overall Score
                  </span>
                  <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {analysis.overallScore}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">/ 100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getScoreProgressColor(analysis.overallScore)}`}
                    style={{ width: `${analysis.overallScore}%` }}
                  />
                </div>
              </div>

              {/* ATS Compatibility */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    ATS Compatibility
                  </span>
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {analysis.atsScore}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">/ 100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getScoreProgressColor(analysis.atsScore)}`}
                    style={{ width: `${analysis.atsScore}%` }}
                  />
                </div>
              </div>

              {/* Content & Impact */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Content & Impact
                  </span>
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {analysis.contentScore}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">/ 100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getScoreProgressColor(analysis.contentScore)}`}
                    style={{ width: `${analysis.contentScore}%` }}
                  />
                </div>
              </div>

              {/* Structure & Layout */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Structure & Clarity
                  </span>
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                    <Gauge className="w-4 h-4" />
                  </div>
                </div>
                <div className="my-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {analysis.structureScore}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">/ 100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getScoreProgressColor(analysis.structureScore)}`}
                    style={{ width: `${analysis.structureScore}%` }}
                  />
                </div>
              </div>
            </div>

            {/* AI Executive Summary */}
            <div className="bg-gradient-to-r from-indigo-50/80 via-white to-purple-50/80 rounded-2xl p-6 border border-indigo-100/80 shadow-xs">
              <div className="flex items-center gap-2 mb-2 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Executive Assessment</span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed font-medium">
                {analysis.summary}
              </p>
            </div>

            {/* Tabs for Detailed Breakdown */}
            <div className="flex items-center gap-2 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'overview'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Strengths & Weaknesses
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('skills')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'skills'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Skills Intelligence ({analysis.skills?.technical?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sections')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'sections'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Section Breakdown ({analysis.sectionAnalysis?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('suggestions')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'suggestions'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Actionable Rewrites ({analysis.suggestions?.length || 0})
              </button>
            </div>

            {/* TAB CONTENT: Strengths & Weaknesses */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths Card */}
                <div className="bg-white rounded-2xl p-6 border border-emerald-100/80 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Identified Strengths ({analysis.strengths?.length || 0})</span>
                  </div>
                  <ul className="space-y-2.5">
                    {analysis.strengths?.map((strength, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses Card */}
                <div className="bg-white rounded-2xl p-6 border border-rose-100/80 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                    <span>Areas For Improvement ({analysis.weaknesses?.length || 0})</span>
                  </div>
                  <ul className="space-y-2.5">
                    {analysis.weaknesses?.map((weakness, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                        <span>{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Skills Intelligence */}
            {activeTab === 'skills' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                    Detected Technical Skills ({analysis.skills?.technical?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.skills?.technical?.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 border border-indigo-200 text-indigo-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                    Detected Soft Skills ({analysis.skills?.soft?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.skills?.soft?.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg text-xs font-semibold bg-purple-50 border border-purple-200 text-purple-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {analysis.skills?.missingRecommended?.length > 0 && (
                  <div className="border-t border-slate-100 pt-6">
                    <h4 className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                      Recommended In-Demand Skills To Add
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.skills.missingRecommended.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800"
                        >
                          + {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: Section Breakdown */}
            {activeTab === 'sections' && (
              <div className="space-y-4">
                {analysis.sectionAnalysis?.map((sec, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">{sec.sectionName}</span>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getScoreColor(
                          sec.score
                        )}`}
                      >
                        {sec.score}/100
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getScoreProgressColor(sec.score)}`}
                        style={{ width: `${sec.score}%` }}
                      />
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{sec.feedback}</p>
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: Actionable Rewrites */}
            {activeTab === 'suggestions' && (
              <div className="space-y-4">
                {analysis.suggestions?.map((sug, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700">
                        {sug.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(sug.improvedText, idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-600">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Rewrite</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-slate-800 mb-1">Issue Identified:</p>
                      <p className="text-xs text-slate-600">{sug.issue}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sug.originalText && (
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Original Phrasing
                          </span>
                          <p className="text-xs text-slate-700 font-mono italic">
                            "{sug.originalText}"
                          </p>
                        </div>
                      )}

                      <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                          High-Impact Rewrite (XYZ Framework)
                        </span>
                        <p className="text-xs text-emerald-950 font-medium">
                          "{sug.improvedText}"
                        </p>
                      </div>
                    </div>

                    {sug.recommendation && (
                      <p className="text-[11px] text-slate-500 italic">
                        Tip: {sug.recommendation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Empty Analysis Prompt */
          selectedResume && (
            <div className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-xs text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Ready for AI Career Intelligence Audit
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Run an instant AI diagnostic on "{selectedResume.originalName || selectedResume.fileName}" to inspect ATS compliance, action verbs, and section quality.
              </p>
              <button
                type="button"
                onClick={() => handleRunAnalysis(selectedResume._id)}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Start AI Analysis</span>
                  </>
                )}
              </button>
            </div>
          )
        )}

        {/* Upload History Table */}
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
                    <th className="py-3 px-4">Words</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {resumes.map((resume) => (
                    <tr
                      key={resume._id}
                      className={`hover:bg-slate-50/50 transition-colors ${
                        selectedResumeId === resume._id ? 'bg-indigo-50/30' : ''
                      }`}
                    >
                      <td className="py-3.5 pr-4">
                        <div
                          className="flex items-center gap-2.5 cursor-pointer"
                          onClick={() => setSelectedResumeId(resume._id)}
                        >
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <span
                            className="font-semibold text-slate-800 truncate max-w-[220px]"
                            title={resume.originalName}
                          >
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
                      <td className="py-3.5 px-4 text-slate-500">
                        {resume.wordCount ? `${resume.wordCount}` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(resume.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            resume.status === 'analyzed'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {resume.status === 'analyzed' ? (
                            <>
                              <Sparkles className="w-3 h-3 text-purple-600" /> Analyzed
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Uploaded
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleDownload(resume)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="Download resume file"
                            aria-label="Download resume file"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedResumeId(resume._id);
                              handleRunAnalysis(resume._id);
                            }}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="Analyze resume"
                            aria-label="Analyze resume"
                          >
                            <Sparkles className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(resume)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete resume"
                            aria-label="Delete resume"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
