import { useState, useEffect } from 'react';
import {
  Sparkles,
  Award,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Building,
  TrendingUp,
  Loader2,
  Trash2,
  History,
  Info,
  ShieldAlert,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { recruiterSimulatorService } from '../../services/recruiterSimulatorService.js';
import resumeService from '../../services/resumeService.js';

export const RecruiterSimulator = () => {
  const [viewState, setViewState] = useState('SETUP'); // 'SETUP' | 'REPORT'
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [experienceLevel, setExperienceLevel] = useState('Entry-Level');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [pastReviews, setPastReviews] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [activeReview, setActiveReview] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchInitialData = async () => {
      try {
        const [resumesData, reviewsData] = await Promise.all([
          (resumeService.getAllResumes ? resumeService.getAllResumes() : resumeService.getHistory()).catch(() => ({ resumes: [] })),
          recruiterSimulatorService.getReviews().catch(() => ({ reviews: [] })),
        ]);
        if (!isMounted) return;
        const rList = resumesData?.resumes || [];
        setResumes(rList);
        if (rList.length > 0) setSelectedResumeId(rList[0]._id);
        setPastReviews(reviewsData?.reviews || []);
      } catch (err) {
        console.error('Failed to load recruiter simulator initial data:', err);
      } finally {
        if (isMounted) setIsInitialLoading(false);
      }
    };

    fetchInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRunSimulation = async (e) => {
    e.preventDefault();
    if (!targetRole.trim()) {
      setErrorMessage('Please specify a target role.');
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await recruiterSimulatorService.analyzeProfile({
        resumeId: selectedResumeId || undefined,
        targetRole: targetRole.trim(),
        experienceLevel,
        company: company.trim(),
        jobDescription: jobDescription.trim(),
      });

      if (res.success && res.review) {
        setActiveReview(res.review);
        setPastReviews((prev) => [res.review, ...prev]);
        setViewState('REPORT');
      } else {
        setErrorMessage(res.message || 'Unable to generate recruiter simulation.');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Recruiter simulation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPastReview = async (reviewId) => {
    setIsLoading(true);
    try {
      const res = await recruiterSimulatorService.getReviewById(reviewId);
      if (res.success && res.review) {
        setActiveReview(res.review);
        setViewState('REPORT');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load past review.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteReview = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this recruiter review record?')) return;
    try {
      await recruiterSimulatorService.deleteReview(id);
      setPastReviews((prev) => prev.filter((r) => r._id !== id));
      if (activeReview && activeReview._id === id) {
        setActiveReview(null);
        setViewState('SETUP');
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const getDecisionBadge = (decision) => {
    switch (decision) {
      case 'STRONG_SHORTLIST':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          label: 'Strong Shortlist',
          icon: CheckCircle2,
          color: 'text-emerald-600',
        };
      case 'SHORTLIST':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          label: 'Shortlisted',
          icon: CheckCircle2,
          color: 'text-blue-600',
        };
      case 'NEEDS_IMPROVEMENT':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          label: 'Needs Improvement',
          icon: AlertTriangle,
          color: 'text-amber-600',
        };
      default:
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          label: 'Unlikely to Shortlist',
          icon: XCircle,
          color: 'text-rose-600',
        };
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 font-semibold text-xs border border-indigo-100 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Module 4A
              </span>
              <span className="text-xs text-slate-500 font-medium">Recruiter Intelligence</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">AI Recruiter Simulator</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Simulate candidate screening from the perspective of an executive technical recruiter.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {viewState === 'REPORT' && (
              <button
                type="button"
                onClick={() => setViewState('SETUP')}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-sm cursor-pointer"
              >
                ← New Simulation
              </button>
            )}
          </div>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {isInitialLoading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Loading candidate profile & recruiter history...</p>
          </div>
        ) : (
          <>
            {/* View State: SETUP */}
            {viewState === 'SETUP' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
                  <h2 className="text-base font-semibold text-slate-900">Configure Recruiter Screening</h2>

                  <form onSubmit={handleRunSimulation} className="space-y-4">
                    {/* Select Resume */}
                    <div>
                      <label htmlFor="resume-select" className="block text-xs font-semibold text-slate-700 mb-1">
                        Select Candidate Resume
                      </label>
                      {resumes.length === 0 ? (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
                          <span>No resumes found. Please upload a resume first.</span>
                          <a href="/dashboard" className="font-semibold underline">Upload</a>
                        </div>
                      ) : (
                        <select
                          id="resume-select"
                          aria-label="Select Candidate Resume"
                          value={selectedResumeId}
                          onChange={(e) => setSelectedResumeId(e.target.value)}
                          className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {resumes.map((r) => (
                            <option key={r._id} value={r._id}>
                              {r.fileName || r.originalName || 'Untitled Resume'} (Uploaded {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recently'})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                {/* Target Role & Level */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="target-role-input" className="block text-xs font-semibold text-slate-700 mb-1">Target Role</label>
                    <input
                      id="target-role-input"
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Full Stack Developer, Backend Engineer"
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="exp-level-select" className="block text-xs font-semibold text-slate-700 mb-1">Experience Level</label>
                    <select
                      id="exp-level-select"
                      aria-label="Experience Level"
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Internship">Internship</option>
                      <option value="Entry-Level">Entry-Level (0-2 yrs)</option>
                      <option value="Mid-Level">Mid-Level (3-5 yrs)</option>
                      <option value="Senior-Level">Senior-Level (5+ yrs)</option>
                      <option value="Lead / Staff">Lead / Staff</option>
                    </select>
                  </div>
                </div>

                {/* Target Company */}
                <div>
                  <label htmlFor="target-company-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Company / Industry (Optional)
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="target-company-input"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Stripe, FinTech, Early-Stage AI Startup"
                      className="w-full text-sm border border-slate-200 rounded-xl pl-9 pr-3 py-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Job Description */}
                <div>
                  <label htmlFor="target-jd-textarea" className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Job Description (Optional but Recommended)
                  </label>
                  <textarea
                    id="target-jd-textarea"
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job description here for hyper-targeted ATS keywords and recruiter screening..."
                    className="w-full text-sm border border-slate-200 rounded-xl p-3 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isLoading || resumes.length === 0}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-medium text-sm transition shadow-md shadow-indigo-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Simulating Recruiter Audit...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Run AI Recruiter Screening
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Past Reviews History */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <History className="w-4 h-4 text-indigo-600" /> Past Simulations
                </h3>
                <span className="text-xs bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-full">
                  {pastReviews.length}
                </span>
              </div>

              {pastReviews.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No previous recruiter screening simulations yet. Run your first assessment above.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {pastReviews.map((rev) => {
                    const badge = getDecisionBadge(rev.simulatedDecision);
                    return (
                      <div
                        key={rev._id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectPastReview(rev._id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            handleSelectPastReview(rev._id);
                          }
                        }}
                        className="p-3 rounded-xl border border-slate-100 hover:border-indigo-200 bg-slate-50/60 hover:bg-indigo-50/30 transition text-left cursor-pointer group flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="text-xs font-semibold text-slate-800 truncate">{rev.targetRole}</p>
                          <p className="text-[11px] text-slate-500">{rev.company || 'General Market'}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                              {badge.label}
                            </span>
                            <span className="text-[10px] font-bold text-indigo-600">{rev.recruiterScore}%</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteReview(e, rev._id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition"
                          title="Delete"
                          aria-label="Delete review"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* View State: REPORT */}
        {viewState === 'REPORT' && activeReview && (
          <div className="space-y-6">
            {/* Disclaimer Alert */}
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-800 text-xs flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <span className="font-semibold">AI Simulation Disclaimer:</span> This report reflects an educational screening simulation powered by Gemini. It does not constitute an actual hiring decision or guarantee recruitment outcomes.
              </div>
            </div>

            {/* Score Hero Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="md:col-span-2 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Role Screening
                    </span>
                    <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {activeReview.targetRole}
                    </span>
                    {activeReview.company && (
                      <span className="text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-full">
                        {activeReview.company}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-900">Simulated Outcome:</h2>
                    {(() => {
                      const badge = getDecisionBadge(activeReview.simulatedDecision);
                      const Icon = badge.icon;
                      return (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-sm font-bold border ${badge.bg}`}>
                          <Icon className="w-4 h-4" />
                          {badge.label}
                        </span>
                      );
                    })()}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed pt-1">
                    {activeReview.decisionReasoning}
                  </p>
                </div>

                {/* Score Gauge */}
                <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-200"
                        strokeWidth="3.2"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={
                          activeReview.recruiterScore >= 75
                            ? 'text-emerald-500'
                            : activeReview.recruiterScore >= 50
                            ? 'text-indigo-500'
                            : 'text-rose-500'
                        }
                        strokeDasharray={`${activeReview.recruiterScore}, 100`}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-2xl font-black text-slate-900">{activeReview.recruiterScore}</span>
                      <span className="text-[10px] text-slate-500 block font-semibold -mt-1">/ 100</span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-700 mt-2">Recruiter Compatibility</span>
                </div>
              </div>

              {/* 5 Pillar Breakdown */}
              {activeReview.detailedEvaluation && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100">
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <p className="text-[11px] text-slate-500 font-medium">Relevance</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {activeReview.detailedEvaluation.resumeRelevanceScore || activeReview.recruiterScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <p className="text-[11px] text-slate-500 font-medium">Tech Skills</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {activeReview.detailedEvaluation.technicalSkillsScore || activeReview.recruiterScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <p className="text-[11px] text-slate-500 font-medium">Experience</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {activeReview.detailedEvaluation.experienceScore || activeReview.recruiterScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <p className="text-[11px] text-slate-500 font-medium">Projects</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {activeReview.detailedEvaluation.projectsScore || activeReview.recruiterScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <p className="text-[11px] text-slate-500 font-medium">ATS Clarity</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {activeReview.detailedEvaluation.clarityAndAtsScore || 80}%
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Strengths & Red Flags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Standout Strengths */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Candidate Strengths & Standouts
                </h3>
                <ul className="space-y-2">
                  {(activeReview.strengths || []).map((s, idx) => (
                    <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100/50">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Red Flags & Weaknesses */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  Red Flags & Rejection Risks
                </h3>
                <ul className="space-y-2">
                  {[...(activeReview.redFlags || []), ...(activeReview.rejectionReasons || [])].slice(0, 5).map((r, idx) => (
                    <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 bg-rose-50/50 p-2.5 rounded-xl border border-rose-100/50">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Missing Qualifications & Weak Projects */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Missing Qualifications */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Missing Required Qualifications
                </h3>
                {(!activeReview.missingQualifications || activeReview.missingQualifications.length === 0) ? (
                  <p className="text-xs text-slate-500">No critical missing qualifications detected for this role.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {activeReview.missingQualifications.map((item, idx) => (
                      <span key={idx} className="px-3 py-1 bg-amber-50 text-amber-800 text-xs font-semibold rounded-lg border border-amber-200">
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Missing Measurable Achievements */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Measurable Impact Opportunities
                </h3>
                <ul className="space-y-2">
                  {(activeReview.missingMeasurableAchievements || []).map((m, idx) => (
                    <li key={idx} className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="font-semibold text-slate-900">{m.area}: </span>
                      <span>{m.feedback}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Weak Project Critique & Suggestions */}
            {activeReview.weakProjectDescriptions?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  Project Descriptions: Recruiter Critique & Improvements
                </h3>
                <div className="space-y-3">
                  {activeReview.weakProjectDescriptions.map((proj, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <h4 className="text-xs font-bold text-slate-900">{proj.projectTitle}</h4>
                      <p className="text-xs text-slate-600">
                        <span className="font-semibold text-rose-700">Recruiter Critique: </span>
                        {proj.critique}
                      </p>
                      <div className="p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-lg text-xs text-indigo-900">
                        <span className="font-semibold">Suggested Fix: </span>
                        {proj.suggestion}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {activeReview.recommendations?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-violet-600" />
                  Actionable Recommendations to Reach Shortlist
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeReview.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-gradient-to-br from-slate-50 to-indigo-50/30 border border-slate-200 space-y-1">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">
                        {rec.category || 'Strategy'}
                      </span>
                      <p className="text-xs font-semibold text-slate-900">{rec.action}</p>
                      <p className="text-[11px] text-slate-600">{rec.impact}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </>
    )}
      </div>
    </DashboardLayout>
  );
};

export default RecruiterSimulator;
