import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  RotateCcw,
  Lightbulb,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import interviewService from '../../services/interviewService.js';
import resumeService from '../../services/resumeService.js';
import jobMatchService from '../../services/jobMatchService.js';

export const InterviewRoom = () => {
  // View states: 'SETUP' | 'ACTIVE' | 'REPORT'
  const [viewState, setViewState] = useState('SETUP');

  // Setup Form State
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [customRole, setCustomRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Mid-Level');
  const [interviewType, setInterviewType] = useState('Technical');
  const [difficulty, setDifficulty] = useState('Moderate');
  const [targetQuestionCount, setTargetQuestionCount] = useState(5);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobMatches, setJobMatches] = useState([]);
  const [selectedJobMatchId, setSelectedJobMatchId] = useState('');

  const [pastInterviews, setPastInterviews] = useState([]);
  const [isStarting, setIsStarting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Active Interview State
  const [activeInterview, setActiveInterview] = useState(null);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // Report State
  const [completedReport, setCompletedReport] = useState(null);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      interviewService.getUserInterviews(),
      resumeService.getHistory(),
      jobMatchService.getJobMatches(),
    ])
      .then(([interviewsRes, resumesRes, jobMatchesRes]) => {
        if (!isMounted) return;
        if (interviewsRes?.success && interviewsRes.interviews) {
          setPastInterviews(interviewsRes.interviews);
        }
        if (resumesRes?.success && resumesRes.resumes?.length > 0) {
          setResumes(resumesRes.resumes);
          setSelectedResumeId(resumesRes.resumes[0]._id);
        }
        if (jobMatchesRes?.success && jobMatchesRes.jobMatches?.length > 0) {
          setJobMatches(jobMatchesRes.jobMatches);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleStartInterview = async (e) => {
    e.preventDefault();
    const finalRole = (customRole.trim() || targetRole).trim();
    if (!finalRole) {
      setErrorMessage('Please specify a target role.');
      return;
    }

    try {
      setIsStarting(true);
      setErrorMessage(null);
      const res = await interviewService.startInterview({
        targetRole: finalRole,
        experienceLevel,
        interviewType,
        difficulty,
        targetQuestionCount,
        resumeId: selectedResumeId || undefined,
        jobMatchId: selectedJobMatchId || undefined,
      });

      if (res.success && res.interview) {
        setActiveInterview(res.interview);
        setCurrentAnswer('');
        setViewState('ACTIVE');
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to start interview session. Please try again.'
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    if (!currentAnswer.trim() || !activeInterview?._id) return;

    try {
      setIsSubmittingAnswer(true);
      setErrorMessage(null);
      const res = await interviewService.submitAnswer(activeInterview._id, {
        answer: currentAnswer.trim(),
      });

      if (res.success && res.interview) {
        setActiveInterview(res.interview);
        setCurrentAnswer('');

        // If this was the final question, proceed to complete evaluation
        if (res.isFinished) {
          handleCompleteEvaluation(res.interview._id);
        }
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to submit response. Please try again.'
      );
    } finally {
      setIsSubmittingAnswer(false);
    }
  };

  const handleCompleteEvaluation = async (interviewId) => {
    const id = interviewId || activeInterview?._id;
    if (!id) return;

    try {
      setIsCompleting(true);
      setErrorMessage(null);
      const res = await interviewService.completeInterview(id);

      if (res.success && res.interview) {
        setCompletedReport(res.interview);
        setPastInterviews((prev) => [res.interview, ...prev]);
        setViewState('REPORT');
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to generate interview evaluation.'
      );
    } finally {
      setIsCompleting(false);
    }
  };

  const handleViewReport = async (interviewId) => {
    try {
      const res = await interviewService.getInterviewById(interviewId);
      if (res.success && res.interview) {
        setCompletedReport(res.interview);
        setViewState('REPORT');
      }
    } catch {
      alert('Failed to load interview report.');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-indigo-700 bg-indigo-50 border-indigo-200';
    if (score >= 40) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-rose-700 bg-rose-50 border-rose-200';
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b border-slate-200/80 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold w-fit mb-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Phase 3B: AI Mock Interview Room</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              AI Interview Room
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Engage in multi-turn mock interview simulations with a simulated Bar Raiser hiring manager. Get question-by-question critiques and model answers.
            </p>
          </div>

          {viewState !== 'SETUP' && (
            <button
              type="button"
              onClick={() => {
                setViewState('SETUP');
                setActiveInterview(null);
                setCompletedReport(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Interview Setup</span>
            </button>
          )}
        </div>

        {/* ======================================================== */}
        {/* VIEW 1: SETUP INTERVIEW CONFIGURATION                   */}
        {/* ======================================================== */}
        {viewState === 'SETUP' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Setup Form */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Configure Interview Simulation
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  The AI interviewer will adapt its questions to your resume context and chosen target role.
                </p>
              </div>

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleStartInterview} className="space-y-4">
                {/* Target Role Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Target Job Role
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {[
                      'Full Stack Developer',
                      'Frontend Developer',
                      'Backend Developer',
                      'Software Engineer',
                      'DevOps Engineer',
                      'Cloud Engineer',
                    ].map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setTargetRole(role);
                          setCustomRole('');
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          targetRole === role && !customRole
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    placeholder="Or enter custom role (e.g. Lead Distributed Systems Engineer)..."
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Experience Level & Type & Difficulty */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Experience Level
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                    >
                      <option value="Entry-Level">Entry-Level (0-2 yrs)</option>
                      <option value="Mid-Level">Mid-Level (2-5 yrs)</option>
                      <option value="Senior">Senior (5-8 yrs)</option>
                      <option value="Lead / Staff">Lead / Staff (8+ yrs)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Interview Type
                    </label>
                    <select
                      value={interviewType}
                      onChange={(e) => setInterviewType(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                    >
                      <option value="Technical">Technical (Coding & Arch)</option>
                      <option value="Behavioral">Behavioral (STAR Method)</option>
                      <option value="Resume-Based">Resume & Project Deep Dive</option>
                      <option value="HR">HR & Cultural Fit</option>
                      <option value="Mixed">Mixed Comprehensive</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Difficulty Level
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                    >
                      <option value="Easy">Easy (Conversational)</option>
                      <option value="Moderate">Moderate (Standard)</option>
                      <option value="Hard">Hard (FAANG Bar Raiser)</option>
                    </select>
                  </div>
                </div>

                {/* Question Count & Contexts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Question Count
                    </label>
                    <select
                      value={targetQuestionCount}
                      onChange={(e) => setTargetQuestionCount(Number(e.target.value))}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                    >
                      <option value={3}>3 Questions (Quick Practice)</option>
                      <option value={5}>5 Questions (Standard)</option>
                      <option value={8}>8 Questions (Full Loop)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Resume Context
                    </label>
                    <select
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                    >
                      <option value="">General Interview</option>
                      {resumes.map((r) => (
                        <option key={r._id} value={r._id}>
                          {r.originalName || r.fileName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Target Job Context (Optional)
                    </label>
                    <select
                      value={selectedJobMatchId}
                      onChange={(e) => setSelectedJobMatchId(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                    >
                      <option value="">No specific job</option>
                      {jobMatches.map((jm) => (
                        <option key={jm._id} value={jm._id}>
                          {jm.jobTitle} ({jm.companyName || 'Company'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={isStarting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-sm disabled:opacity-50 transition-all"
                  >
                    {isStarting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Initializing Bar Raiser Session...</span>
                      </>
                    ) : (
                      <>
                        <Video className="w-4 h-4" />
                        <span>Enter Interview Room</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Past Interview History */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Past Mock Interviews
                </h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {pastInterviews.length}
                </span>
              </div>

              {pastInterviews.length === 0 ? (
                <div className="py-8 text-center text-slate-400 space-y-2">
                  <Video className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs">No mock interviews completed yet.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {pastInterviews.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => handleViewReport(item._id)}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all cursor-pointer flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.targetRole}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.interviewType} • {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {item.overallScore !== null ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getScoreColor(
                              item.overallScore
                            )}`}
                          >
                            {item.overallScore}%
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700">
                            In Progress
                          </span>
                        )}
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: ACTIVE MULTI-TURN INTERVIEW ROOM                 */}
        {/* ======================================================== */}
        {viewState === 'ACTIVE' && activeInterview && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Session Status Header */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Live Session: {activeInterview.targetRole}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {activeInterview.interviewType} • Question {activeInterview.currentQuestionIndex + 1} of{' '}
                  {activeInterview.targetQuestionCount}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleCompleteEvaluation()}
                disabled={isCompleting}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 border border-slate-200 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                {isCompleting ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Evaluating...
                  </span>
                ) : (
                  <span>Conclude Early</span>
                )}
              </button>
            </div>

            {/* Transcript of previous completed questions & answers */}
            <div className="space-y-4">
              {activeInterview.exchanges?.map((exch, idx) => {
                const isCurrent = idx === activeInterview.currentQuestionIndex;
                if (!exch.candidateAnswer && !isCurrent) return null;

                return (
                  <div key={idx} className="space-y-3">
                    {/* Interviewer Message Bubble */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm text-xs font-bold">
                        AI
                      </div>
                      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs max-w-2xl text-xs sm:text-sm text-slate-800 leading-relaxed font-medium space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          <span>Question #{exch.questionNumber}</span>
                          <span>{exch.category}</span>
                        </div>
                        <p>{exch.question}</p>
                      </div>
                    </div>

                    {/* Candidate Answer Bubble (if answered) */}
                    {exch.candidateAnswer && (
                      <div className="flex items-start justify-end gap-3">
                        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200/80 shadow-xs max-w-2xl text-xs sm:text-sm text-indigo-950 leading-relaxed font-normal">
                          <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-1">
                            Your Response
                          </p>
                          <p className="whitespace-pre-wrap">{exch.candidateAnswer}</p>
                        </div>
                        <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 font-bold text-xs">
                          You
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Active Question Input Area */}
            {activeInterview.exchanges[activeInterview.currentQuestionIndex] &&
              !activeInterview.exchanges[activeInterview.currentQuestionIndex].candidateAnswer && (
                <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Draft Your Response</span>
                    <span className="text-[11px] text-slate-400 font-normal">
                      {currentAnswer.length} characters
                    </span>
                  </div>

                  <form onSubmit={handleAnswerSubmit} className="space-y-3">
                    <textarea
                      rows={5}
                      value={currentAnswer}
                      onChange={(e) => setCurrentAnswer(e.target.value)}
                      placeholder="Structure your answer clearly (e.g. context, technical approach, key tradeoffs, metrics/outcome)..."
                      className="w-full text-xs sm:text-sm p-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                      required
                    />

                    <div className="flex items-center justify-between">
                      <p className="text-[11px] text-slate-400 italic">
                        Text response mode. Voice engine ready for future audio streaming.
                      </p>
                      <button
                        type="submit"
                        disabled={isSubmittingAnswer || !currentAnswer.trim()}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-sm disabled:opacity-50 transition-all"
                      >
                        {isSubmittingAnswer ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Evaluating & Generating Follow-up...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit Response</span>
                            <Send className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 3: COMPREHENSIVE BAR RAISER EVALUATION REPORT       */}
        {/* ======================================================== */}
        {viewState === 'REPORT' && completedReport && (
          <div className="space-y-6">
            {/* Executive Score Card */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <span>Bar Raiser Debrief</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-indigo-600 font-bold">{completedReport.interviewType}</span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {completedReport.targetRole} Assessment Report
                </h3>
                <p className="text-xs text-slate-500">
                  Concluded on {new Date(completedReport.completedAt || completedReport.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {completedReport.overallScore || completedReport.evaluation?.overallScore}%
                  </span>
                  <p className="text-[11px] font-semibold text-slate-400">Overall Rating</p>
                </div>
                <div
                  className={`px-4 py-2 rounded-xl border text-xs font-extrabold uppercase tracking-wider ${getScoreColor(
                    completedReport.overallScore || completedReport.evaluation?.overallScore || 70
                  )}`}
                >
                  {(completedReport.overallScore || 70) >= 75 ? 'Recommended Pass' : 'Needs Practice'}
                </div>
              </div>
            </div>

            {/* Pillar Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Technical Depth
                </span>
                <p className="text-2xl font-extrabold text-slate-900">
                  {completedReport.evaluation?.technicalScore || 70}%
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className="bg-indigo-600 h-1.5 rounded-full"
                    style={{ width: `${completedReport.evaluation?.technicalScore || 70}%` }}
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Communication & Clarity
                </span>
                <p className="text-2xl font-extrabold text-slate-900">
                  {completedReport.evaluation?.communicationScore || 75}%
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full"
                    style={{ width: `${completedReport.evaluation?.communicationScore || 75}%` }}
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Problem Solving
                </span>
                <p className="text-2xl font-extrabold text-slate-900">
                  {completedReport.evaluation?.problemSolvingScore || 72}%
                </p>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className="bg-purple-600 h-1.5 rounded-full"
                    style={{ width: `${completedReport.evaluation?.problemSolvingScore || 72}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Summary */}
            {completedReport.evaluation?.summary && (
              <div className="bg-indigo-50/70 rounded-2xl p-6 border border-indigo-200/70 shadow-xs space-y-1">
                <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                  Executive Assessment
                </p>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                  {completedReport.evaluation.summary}
                </p>
              </div>
            )}

            {/* Strong vs Weak Answers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-emerald-100/80 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Key Strengths Observed</span>
                </div>
                <ul className="space-y-2">
                  {completedReport.evaluation?.strongAnswers?.map((ans, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{ans}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-rose-100/80 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span>Areas Needing Polishing</span>
                </div>
                <ul className="space-y-2">
                  {completedReport.evaluation?.weakAnswers?.map((ans, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{ans}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Cross-Module Workflow Bridge */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-50 to-indigo-50 dark:bg-violet-950/20 border border-violet-200/80 dark:border-violet-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Target weaknesses identified. Turn these growth areas into prioritized milestones in your Career Roadmap.
                </span>
              </div>
              <Link
                to="/career-roadmap"
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-violet-600 text-white hover:bg-violet-700 shadow-xs flex items-center gap-1.5 self-end sm:self-auto shrink-0 transition-all cursor-pointer"
              >
                <span>Update Roadmap</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Model Improved Answers Suggestions */}
            {completedReport.evaluation?.suggestedImprovedAnswers?.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <h4 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>How to Elevate Your Answers (Model Responses)</span>
                </h4>

                <div className="space-y-4">
                  {completedReport.evaluation.suggestedImprovedAnswers.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                    >
                      <p className="text-xs font-bold text-slate-900">Q: {item.question}</p>
                      {item.candidateResponse && (
                        <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-600">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                            What you said:
                          </span>
                          "{item.candidateResponse}"
                        </div>
                      )}
                      <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 font-medium">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-0.5">
                          Better High-Impact Answer:
                        </span>
                        "{item.betterModelResponse}"
                      </div>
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

export default InterviewRoom;
