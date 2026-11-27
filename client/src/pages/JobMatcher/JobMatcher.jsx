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
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import resumeService from '../../services/resumeService.js';
import jobMatchService from '../../services/jobMatchService.js';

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
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b border-slate-200/80 pb-6">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold w-fit mb-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Phase 2: AI Job Matching</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Job Match Intelligence
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Compare your resume profile against target job postings to uncover matching skill criteria, missing keywords, and tailored recommendations.
          </p>
        </div>

        {/* Form and History Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Match Submission Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Compare Resume Against Job Posting
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Paste the job requirements to calculate exact skill alignment and ATS keyword parity.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Resume Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Select Resume
                  </label>
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  >
                    {resumes.length === 0 && <option value="">No resumes uploaded</option>}
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.originalName || r.fileName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Job Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Target Role Title
                  </label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Full Stack Engineer"
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Company Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Stripe / Google"
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Job Description */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Paste Full Job Description
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {jobDescription.length} characters
                  </span>
                </div>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={6}
                  placeholder="Paste the full job responsibilities, qualifications, and tech stack requirements here..."
                  className="w-full text-xs font-normal p-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                  required
                />
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting || resumes.length === 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Matching against Job...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Calculate Job Fit</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Past Matches List */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Comparison History
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {matchHistory.length}
              </span>
            </div>

            {matchHistory.length === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-2">
                <Briefcase className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs">No previous job comparisons.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {matchHistory.map((m) => {
                  const badge = getScoreBadge(m.matchScore);
                  const isSelected = currentMatch?._id === m._id;
                  return (
                    <div
                      key={m._id}
                      onClick={() => setCurrentMatch(m)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/40 shadow-xs'
                          : 'border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {m.jobTitle}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {m.companyName || 'Target Role'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}
                        >
                          {m.matchScore}%
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDelete(m._id, e)}
                          disabled={deletingId === m._id}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                          title="Delete comparison"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-teal-50 dark:bg-indigo-950/20 border border-indigo-200/80 dark:border-indigo-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Target Role Match Score: {currentMatch.matchScore}%. Generate custom application materials, tailored cover letter, and recruiter outreach pitch.
                </span>
              </div>
              <Link
                to="/application-assistant"
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs flex items-center gap-1.5 self-end sm:self-auto shrink-0 transition-all cursor-pointer"
              >
                <span>Draft Application Pitch</span>
                <Briefcase className="w-3.5 h-3.5" />
              </Link>
            </div>
            {/* Top Match Header Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 text-indigo-600 text-xs font-semibold mb-1">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>
                      {currentMatch.companyName ? `${currentMatch.companyName} • ` : ''}
                      {currentMatch.jobTitle}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    Job Match Evaluation
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Compared with: {currentMatch.resume?.originalName || 'Selected Resume'} •{' '}
                    {new Date(currentMatch.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {currentMatch.matchScore}%
                    </span>
                    <p className="text-[11px] font-semibold text-slate-400">Match Compatibility</p>
                  </div>
                  <div
                    className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold ${
                      getScoreBadge(currentMatch.matchScore).bg
                    }`}
                  >
                    {getScoreBadge(currentMatch.matchScore).label}
                  </div>
                </div>
              </div>

              {/* Match Executive Summary */}
              {currentMatch.summary && (
                <div className="pt-5">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Alignment Summary
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {currentMatch.summary}
                  </p>
                </div>
              )}
            </div>

            {/* Skills Alignment Matrix Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Matching Skills */}
              <div className="bg-white rounded-2xl p-6 border border-emerald-100/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Matching Skills ({currentMatch.matchingSkills?.length || 0})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentMatch.matchingSkills?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200"
                    >
                      ✓ {skill}
                    </span>
                  ))}
                  {(!currentMatch.matchingSkills || currentMatch.matchingSkills.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No direct matches identified.</p>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="bg-white rounded-2xl p-6 border border-rose-100/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wider">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <span>Missing Requirements ({currentMatch.missingSkills?.length || 0})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentMatch.missingSkills?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200"
                    >
                      ✕ {skill}
                    </span>
                  ))}
                  {(!currentMatch.missingSkills || currentMatch.missingSkills.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No missing skills detected.</p>
                  )}
                </div>
              </div>

              {/* Partial Matches */}
              <div className="bg-white rounded-2xl p-6 border border-amber-100/80 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-amber-700 font-bold text-xs uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Partial Matches ({currentMatch.partialMatches?.length || 0})</span>
                </div>
                <div className="space-y-2">
                  {currentMatch.partialMatches?.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200 text-xs space-y-0.5"
                    >
                      <p className="font-bold text-amber-900">{item.skill}</p>
                      <p className="text-[11px] text-amber-800 leading-tight">{item.reason}</p>
                    </div>
                  ))}
                  {(!currentMatch.partialMatches || currentMatch.partialMatches.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No partial matches.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Experience and Education Match Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Experience Assessment */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                    <TrendingUp className="w-4 h-4 text-indigo-600" />
                    <span>Experience Fit</span>
                  </div>
                  <span className="text-xs font-bold text-slate-800">
                    {currentMatch.experienceMatch?.score || 70}/100
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${currentMatch.experienceMatch?.score || 70}%` }}
                  />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {currentMatch.experienceMatch?.assessment || 'Experience requirements evaluated.'}
                </p>
              </div>

              {/* Education Assessment */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                    <GraduationCap className="w-4 h-4 text-purple-600" />
                    <span>Education & Credentials Fit</span>
                  </div>
                  <span className="text-xs font-bold text-slate-800">
                    {currentMatch.educationMatch?.score || 75}/100
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-purple-600"
                    style={{ width: `${currentMatch.educationMatch?.score || 75}%` }}
                  />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {currentMatch.educationMatch?.assessment || 'Education qualifications evaluated.'}
                </p>
              </div>
            </div>

            {/* Actionable Tailoring Recommendations */}
            {currentMatch.recommendations?.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-600" />
                  <span>Tailoring Recommendations to Increase Match Score</span>
                </h4>
                <ul className="space-y-3">
                  {currentMatch.recommendations.map((rec, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px]">
                        {idx + 1}
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default JobMatcher;
