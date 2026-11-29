import { useState, useEffect } from 'react';
import {
  Sparkles,
  Award,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Building,
  Loader2,
  Trash2,
  History,
  ShieldAlert,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { recruiterSimulatorService } from '../../services/recruiterSimulatorService.js';
import resumeService from '../../services/resumeService.js';
import { MetricRing } from '../../components/visual/MetricRing.jsx';
import { RecruiterHeatmapSimulator } from '../../components/visual/RecruiterHeatmapSimulator.jsx';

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
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Recruiter Sim
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Hiring Simulation</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">Recruiter Simulator</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Simulate candidate screening from the perspective of an executive technical recruiter.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {viewState === 'REPORT' && (
              <button
                type="button"
                onClick={() => setViewState('SETUP')}
                className="glass-panel px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition cursor-pointer"
              >
                ← New Simulation
              </button>
            )}
          </div>
        </div>

        {errorMessage && (
          <div className="glass-panel p-3.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {isInitialLoading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-indigo-400 mx-auto" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Loading candidate profile...</p>
          </div>
        ) : (
          <>
            {/* View State: SETUP */}
            {viewState === 'SETUP' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form */}
                <div className="lg:col-span-2 glass-panel rounded-2xl p-6 shadow-xs space-y-5">
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Configure Screening</h2>

                  <form onSubmit={handleRunSimulation} className="space-y-4">
                    {/* Select Resume */}
                    <div>
                      <label htmlFor="resume-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Candidate Resume
                      </label>
                      {resumes.length === 0 ? (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs flex items-center justify-between">
                          <span>No resumes found. Please upload a resume first.</span>
                          <a href="/dashboard" className="font-semibold underline">Upload</a>
                        </div>
                      ) : (
                        <select
                          id="resume-select"
                          aria-label="Select Candidate Resume"
                          value={selectedResumeId}
                          onChange={(e) => setSelectedResumeId(e.target.value)}
                          className="w-full text-xs border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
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
                    <label htmlFor="target-role-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Role</label>
                    <input
                      id="target-role-input"
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Full Stack Developer"
                      className="w-full text-xs border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="exp-level-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Experience Level</label>
                    <select
                      id="exp-level-select"
                      aria-label="Experience Level"
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full text-xs border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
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
                  <label htmlFor="target-company-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Company / Industry (Optional)
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="target-company-input"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Stripe, FinTech"
                      className="w-full text-xs border border-slate-200 dark:border-white/10 rounded-xl pl-9 pr-3 py-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Job Description */}
                <div>
                  <label htmlFor="target-jd-textarea" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Job Description (Optional)
                  </label>
                  <textarea
                    id="target-jd-textarea"
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job description here..."
                    className="w-full text-xs border border-slate-200 dark:border-white/10 rounded-xl p-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isLoading || resumes.length === 0}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-medium text-xs transition shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Simulating Recruiter Audit...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Run AI Recruiter Screening
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Past Reviews History */}
            <div className="glass-panel rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <History className="w-3.5 h-3.5 text-indigo-500" /> Past Simulations
                </h3>
                <span className="text-[10px] bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 font-semibold px-2 py-0.5 rounded-full">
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
                        className="p-3 rounded-xl border border-slate-200/50 dark:border-white/5 hover:border-indigo-500/30 bg-slate-50/50 dark:bg-white/5 transition text-left cursor-pointer group flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{rev.targetRole}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{rev.company || 'General Market'}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                              {badge.label}
                            </span>
                            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">{rev.recruiterScore}%</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteReview(e, rev._id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition"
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
            {/* Score Hero Card with MetricRing & Heatmap */}
            <div className="glass-panel p-6 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="md:col-span-2 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Role Screening
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-500/10 px-2.5 py-0.5 rounded-full">
                      {activeReview.targetRole}
                    </span>
                    {activeReview.company && (
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-500/5 border border-slate-200/50 dark:border-slate-800/50 px-2.5 py-0.5 rounded-full">
                        {activeReview.company}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Outcome:</h2>
                    {(() => {
                      const badge = getDecisionBadge(activeReview.simulatedDecision);
                      const Icon = badge.icon;
                      return (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${badge.bg}`}>
                          <Icon className="w-4 h-4" />
                          {badge.label}
                        </span>
                      );
                    })()}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                    {activeReview.decisionReasoning}
                  </p>
                </div>

                {/* Score Gauge with MetricRing */}
                <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-500/5 border border-slate-200/50 dark:border-slate-800/50">
                  <MetricRing
                    score={activeReview.recruiterScore}
                    size={105}
                    strokeWidth={8}
                    label="Screening"
                    color={
                      activeReview.recruiterScore >= 75
                        ? 'emerald'
                        : activeReview.recruiterScore >= 50
                        ? 'indigo'
                        : 'rose'
                    }
                  />
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-2">
                    Recruiter Score
                  </span>
                </div>
              </div>

              {/* 5 Pillar Breakdown */}
              {activeReview.detailedEvaluation && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
                  <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/40 dark:border-slate-800/40 text-center">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Relevance</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {activeReview.detailedEvaluation.resumeRelevanceScore || activeReview.recruiterScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/40 dark:border-slate-800/40 text-center">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Skills</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {activeReview.detailedEvaluation.technicalSkillsScore || activeReview.recruiterScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/40 dark:border-slate-800/40 text-center">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Experience</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {activeReview.detailedEvaluation.experienceScore || activeReview.recruiterScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/40 dark:border-slate-800/40 text-center">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Projects</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {activeReview.detailedEvaluation.projectsScore || activeReview.recruiterScore}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/40 dark:border-slate-800/40 text-center">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">ATS Clarity</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {activeReview.detailedEvaluation.clarityAndAtsScore || 80}%
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Recruiter 6-Second Attention Heatmap Simulator */}
            <div className="glass-panel p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    6-Second Recruiter Attention Simulation
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    AI-modeled attention heuristics based on technical triage criteria. Not actual eye-tracking hardware.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 self-start sm:self-auto">
                  Simulation Only
                </span>
              </div>
              <RecruiterHeatmapSimulator />
            </div>

            {/* Strengths & Red Flags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Standout Strengths */}
              <div className="glass-panel p-5 space-y-3 border-emerald-500/20">
                <h3 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Key Standouts</span>
                </h3>
                <ul className="space-y-2">
                  {(activeReview.strengths || []).map((s, idx) => (
                    <li key={idx} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 bg-emerald-500/5 p-2 rounded-xl border border-emerald-500/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Red Flags & Weaknesses */}
              <div className="glass-panel p-5 space-y-3 border-rose-500/20">
                <h3 className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Rejection Risks</span>
                </h3>
                <ul className="space-y-2">
                  {[...(activeReview.redFlags || []), ...(activeReview.rejectionReasons || [])].slice(0, 5).map((r, idx) => (
                    <li key={idx} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 bg-rose-500/5 p-2 rounded-xl border border-rose-500/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommendations */}
            {activeReview.recommendations?.length > 0 && (
              <div className="glass-panel p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Award className="w-4 h-4 text-violet-500" />
                  <span>Actionable Directives</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {activeReview.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-500/5 border border-slate-200/50 dark:border-slate-800/50 space-y-0.5">
                      <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block">
                        {rec.category || 'Strategy'}
                      </span>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">{rec.action}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{rec.impact}</p>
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
