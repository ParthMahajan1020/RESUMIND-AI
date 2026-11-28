import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Trash2,
  TrendingUp,
  GraduationCap,
  Award,
  ChevronRight,
  Target,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import resumeService from '../../services/resumeService.js';
import jobMatchService from '../../services/jobMatchService.js';
import { MetricRing } from '../../components/visual/MetricRing.jsx';

export const JobMatcher = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const [currentMatch, setCurrentMatch] = useState(null);
  const [matchHistory, setMatchHistory] = useState([]);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch resumes and match history
  useEffect(() => {
    let isMounted = true;
    Promise.all([
      resumeService.getHistory(),
      jobMatchService.getJobMatches(),
    ])
      .then(([resumesRes, matchesRes]) => {
        if (!isMounted) return;
        if (resumesRes?.success && resumesRes.resumes?.length > 0) {
          setResumes(resumesRes.resumes);
          setSelectedResumeId((prev) => prev || resumesRes.resumes[0]._id);
        }
        if (matchesRes?.success && matchesRes.jobMatches) {
          setMatchHistory(matchesRes.jobMatches);
          setCurrentMatch((prev) => prev || matchesRes.jobMatches[0] || null);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedResumeId) {
      setErrorMessage('Please select a resume to match.');
      return;
    }
    if (!jobDescription.trim() || jobDescription.trim().length < 30) {
      setErrorMessage('Please paste a full job description (at least 30 characters).');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      const res = await jobMatchService.createJobMatch({
        resumeId: selectedResumeId,
        jobTitle,
        companyName,
        jobDescription,
      });

      if (res.success && res.jobMatch) {
        setCurrentMatch(res.jobMatch);
        setMatchHistory((prev) => [res.jobMatch, ...prev]);
        // Reset form inputs except resume
        setJobTitle('');
        setCompanyName('');
        setJobDescription('');
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to analyze job match. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      setDeletingId(id);
      await jobMatchService.deleteJobMatch(id);
      setMatchHistory((prev) => prev.filter((m) => m._id !== id));
      if (currentMatch?._id === id) {
        setCurrentMatch(null);
      }
    } catch {
      // Handled
    } finally {
      setDeletingId(null);
    }
  };

  const getScoreBadge = (score) => {
    if (score >= 80) {
      return {
        label: 'Strong Match',
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        bar: 'bg-emerald-500',
      };
    }
    if (score >= 60) {
      return {
        label: 'Moderate Fit',
        bg: 'bg-amber-50 text-amber-700 border-amber-200',
        bar: 'bg-amber-500',
      };
    }
    return {
      label: 'Needs Tailoring',
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      bar: 'bg-rose-500',
    };
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/60 dark:border-slate-800/60">
          <div>
            <div className="flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold w-fit mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Target Role Parity</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Job Match Intelligence
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <Target className="w-4 h-4 text-indigo-500" />
            <span>Real-time ATS & requirement correlation</span>
          </div>
        </div>

        {/* Form and History Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Match Submission Form */}
          <div className="lg:col-span-2 glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-500" />
                <span>Calculate Job Fit</span>
              </h3>
              <span className="text-[11px] text-slate-400">
                {jobDescription.length} chars
              </span>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Resume Selector */}
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Source Resume
                  </label>
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  >
                    {resumes.length === 0 && <option value="">No resumes</option>}
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.originalName || r.fileName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Job Title */}
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Target Role
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Company Name */}
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Stripe, OpenAI"
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Job Description */}
              <div>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={4}
                  placeholder="Paste job requirements or duties here..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed font-mono text-[11px]"
                  required
                />
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting || resumes.length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Analyzing Alignment...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Evaluate Alignment</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Past Matches List */}
          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Matches
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {matchHistory.length}
              </span>
            </div>

            {matchHistory.length === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-2">
                <Briefcase className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-700" />
                <p className="text-xs">No previous evaluations</p>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                {matchHistory.map((m) => {
                  const badge = getScoreBadge(m.matchScore);
                  const isSelected = currentMatch?._id === m._id;
                  return (
                    <div
                      key={m._id}
                      onClick={() => setCurrentMatch(m)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-indigo-500/50 bg-indigo-500/10 shadow-xs'
                          : 'border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {m.jobTitle}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {m.companyName || 'Target Role'}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}
                        >
                          {m.matchScore}%
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDelete(m._id, e)}
                          disabled={deletingId === m._id}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded transition-colors cursor-pointer"
                          title="Delete comparison"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Selected Match Results View */}
        {currentMatch && (
          <div className="space-y-6">
            {/* Cross-Module Workflow Bridge */}
            <div className="p-3.5 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  Target Fit: {currentMatch.matchScore}%. Tailor resume bullets and application pitch.
                </span>
              </div>
              <Link
                to="/application-assistant"
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
              >
                <span>Application Pitch</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Top Match Header Card with MetricRing */}
            <div className="glass-panel p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200/50 dark:border-slate-800/50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-indigo-500 text-xs font-semibold">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>
                      {currentMatch.companyName ? `${currentMatch.companyName} • ` : ''}
                      {currentMatch.jobTitle}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Role Compatibility Diagnostics
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Source: {currentMatch.resume?.originalName || 'Active Resume'} •{' '}
                    {new Date(currentMatch.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <MetricRing
                    score={currentMatch.matchScore}
                    size={100}
                    strokeWidth={8}
                    label="Alignment"
                    color={
                      currentMatch.matchScore >= 80
                        ? 'emerald'
                        : currentMatch.matchScore >= 60
                        ? 'indigo'
                        : 'rose'
                    }
                  />
                  <div className="space-y-1">
                    <div
                      className={`px-3 py-1 rounded-full border text-[11px] font-bold text-center ${
                        getScoreBadge(currentMatch.matchScore).bg
                      }`}
                    >
                      {getScoreBadge(currentMatch.matchScore).label}
                    </div>
                    <p className="text-[10px] text-center text-slate-400">ATS Verdict</p>
                  </div>
                </div>
              </div>

              {/* Match Executive Summary */}
              {currentMatch.summary && (
                <div className="pt-4">
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {currentMatch.summary}
                  </p>
                </div>
              )}
            </div>

            {/* Skills Alignment Matrix Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Matching Skills */}
              <div className="glass-panel p-5 space-y-3 border-emerald-500/20">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Matched ({currentMatch.matchingSkills?.length || 0})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentMatch.matchingSkills?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                    >
                      ✓ {skill}
                    </span>
                  ))}
                  {(!currentMatch.matchingSkills || currentMatch.matchingSkills.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No direct matches</p>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="glass-panel p-5 space-y-3 border-rose-500/20">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                  <XCircle className="w-4 h-4" />
                  <span>Gaps ({currentMatch.missingSkills?.length || 0})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentMatch.missingSkills?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                    >
                      ✕ {skill}
                    </span>
                  ))}
                  {(!currentMatch.missingSkills || currentMatch.missingSkills.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No missing requirements</p>
                  )}
                </div>
              </div>

              {/* Partial Matches */}
              <div className="glass-panel p-5 space-y-3 border-amber-500/20">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Adjacent ({currentMatch.partialMatches?.length || 0})</span>
                </div>
                <div className="space-y-2">
                  {currentMatch.partialMatches?.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-0.5"
                    >
                      <p className="font-bold text-amber-600 dark:text-amber-400 text-[11px]">{item.skill}</p>
                      <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-tight">{item.reason}</p>
                    </div>
                  ))}
                  {(!currentMatch.partialMatches || currentMatch.partialMatches.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No partial matches</p>
                  )}
                </div>
              </div>
            </div>

            {/* Experience and Education Match Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Experience Assessment */}
              <div className="glass-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <TrendingUp className="w-4 h-4 text-indigo-500" />
                    <span>Experience Fit</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {currentMatch.experienceMatch?.score || 70}%
                  </span>
                </div>

                <div className="w-full bg-slate-200/50 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500"
                    style={{ width: `${currentMatch.experienceMatch?.score || 70}%` }}
                  />
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {currentMatch.experienceMatch?.assessment || 'Experience requirements evaluated.'}
                </p>
              </div>

              {/* Education Assessment */}
              <div className="glass-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <GraduationCap className="w-4 h-4 text-purple-500" />
                    <span>Credentials Fit</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {currentMatch.educationMatch?.score || 75}%
                  </span>
                </div>

                <div className="w-full bg-slate-200/50 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                    style={{ width: `${currentMatch.educationMatch?.score || 75}%` }}
                  />
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {currentMatch.educationMatch?.assessment || 'Education qualifications evaluated.'}
                </p>
              </div>
            </div>

            {/* Recommendations */}
            {currentMatch.recommendations?.length > 0 && (
              <div className="glass-panel p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-500" />
                  <span>Optimization Directives</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {currentMatch.recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-500/5 border border-slate-200/50 dark:border-slate-800/50 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <span className="w-4 h-4 rounded-full bg-indigo-500/10 text-indigo-500 font-bold flex items-center justify-center shrink-0 text-[10px]">
                        {idx + 1}
                      </span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default JobMatcher;
