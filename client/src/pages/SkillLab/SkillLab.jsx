import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Sparkles,
  Award,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Check,
  RotateCcw,
  BookOpen,
  Code2,
  ChevronRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import skillAssessmentService from '../../services/skillAssessmentService.js';
import resumeService from '../../services/resumeService.js';
import { MetricRing } from '../../components/visual/MetricRing.jsx';

export const SkillLab = () => {
  // View states: 'SETUP' | 'ACTIVE_ASSESSMENT' | 'REPORT'
  const [viewState, setViewState] = useState('SETUP');

  // Setup Form State
  const [skillSummary, setSkillSummary] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [customSkill, setCustomSkill] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [questionCount, setQuestionCount] = useState(5);
  const [pastAssessments, setPastAssessments] = useState([]);

  // Active Assessment State
  const [activeAssessment, setActiveAssessment] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { [qId]: answerString }
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Completed Report State
  const [completedReport, setCompletedReport] = useState(null);

  // Fetch initial skills and past assessments
  useEffect(() => {
    let isMounted = true;
    Promise.all([
      skillAssessmentService.getSkillsSummary(),
      skillAssessmentService.getUserAssessments(),
      resumeService.getHistory(),
    ])
      .then(([summaryRes, assessmentsRes, resumesRes]) => {
        if (!isMounted) return;
        if (summaryRes?.success && summaryRes.summary) {
          setSkillSummary(summaryRes.summary);
          if (summaryRes.summary.claimedSkills?.length > 0) {
            setSelectedSkill(summaryRes.summary.claimedSkills[0]);
          }
        }
        if (assessmentsRes?.success && assessmentsRes.assessments) {
          setPastAssessments(assessmentsRes.assessments);
        }
        if (resumesRes?.success && resumesRes.resumes?.length > 0) {
          setResumes(resumesRes.resumes);
          setSelectedResumeId(resumesRes.resumes[0]._id);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleStartAssessment = async (e) => {
    e.preventDefault();
    const targetSkill = (customSkill.trim() || selectedSkill).trim();
    if (!targetSkill) {
      setErrorMessage('Please select or type a skill to verify.');
      return;
    }

    try {
      setIsGenerating(true);
      setErrorMessage(null);
      const res = await skillAssessmentService.generateAssessment({
        skill: targetSkill,
        difficulty,
        questionCount,
        resumeId: selectedResumeId || undefined,
      });

      if (res.success && res.assessment) {
        setActiveAssessment(res.assessment);
        setCurrentQIndex(0);
        setUserAnswers({});
        setViewState('ACTIVE_ASSESSMENT');
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to generate assessment. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectAnswer = (qId, answerValue) => {
    setUserAnswers((prev) => ({
      ...prev,
      [qId]: answerValue,
    }));
  };

  const handleSubmitAssessment = async () => {
    if (!activeAssessment?._id) return;

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const formattedAnswers = activeAssessment.questions.map((q) => ({
        questionId: q.id,
        userAnswer: userAnswers[q.id] || '',
      }));

      const res = await skillAssessmentService.submitAssessment(activeAssessment._id, {
        answers: formattedAnswers,
      });

      if (res.success && res.assessment) {
        setCompletedReport(res.assessment);
        setPastAssessments((prev) => [res.assessment, ...prev]);
        setShowConfirmModal(false);
        setViewState('REPORT');

        // Refresh skill summary in background
        skillAssessmentService.getSkillsSummary().then((sRes) => {
          if (sRes?.success && sRes.summary) {
            setSkillSummary(sRes.summary);
          }
        });
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to submit and evaluate assessment.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewReport = async (assessmentId) => {
    try {
      const res = await skillAssessmentService.getAssessmentById(assessmentId);
      if (res.success && res.assessment) {
        setCompletedReport(res.assessment);
        setViewState('REPORT');
      }
    } catch {
      alert('Failed to load assessment report.');
    }
  };

  const getProficiencyColor = (level) => {
    switch (level) {
      case 'Advanced':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Proficient':
        return 'text-indigo-700 bg-indigo-50 border-indigo-200';
      case 'Intermediate':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'Developing':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      default:
        return 'text-rose-700 bg-rose-50 border-rose-200';
    }
  };

  const getScoreBadge = (score) => {
    if (score >= 90) return { label: 'Advanced', color: 'text-emerald-600 bg-emerald-50' };
    if (score >= 75) return { label: 'Proficient', color: 'text-indigo-600 bg-indigo-50' };
    if (score >= 60) return { label: 'Intermediate', color: 'text-blue-600 bg-blue-50' };
    if (score >= 40) return { label: 'Developing', color: 'text-amber-600 bg-amber-50' };
    return { label: 'Beginner', color: 'text-rose-600 bg-rose-50' };
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-slate-200/60 dark:border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold w-fit mb-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-500" />
              <span>Skill Verification Lab</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Proof-of-Work Verification
            </h1>
          </div>

          {viewState !== 'SETUP' && (
            <button
              type="button"
              onClick={() => {
                setViewState('SETUP');
                setActiveAssessment(null);
                setCompletedReport(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Lab Home</span>
            </button>
          )}
        </div>

        {/* ======================================================== */}
        {/* VIEW 1: SETUP & DASHBOARD                                */}
        {/* ======================================================== */}
        {viewState === 'SETUP' && (
          <div className="space-y-6">
            {/* Claimed vs Verified Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-panel p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Claimed Skills
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {skillSummary?.totalClaimed || 0}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-500/10 text-slate-500 dark:text-slate-400">
                  <Code2 className="w-5 h-5" />
                </div>
              </div>

              <div className="glass-panel p-4 flex items-center justify-between border-indigo-500/20">
                <div>
                  <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    Verified Competencies
                  </p>
                  <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {skillSummary?.totalVerified || 0}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>

              <div className="glass-panel p-4 flex items-center justify-between border-emerald-500/20">
                <div>
                  <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    Assessments Passed
                  </p>
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {pastAssessments.filter((a) => (a.score || 0) >= 60).length}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Award className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Cross-Module Workflow Bridge */}
            <div className="p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  {skillSummary?.totalVerified || 0} skills verified. Match verified proof against open positions.
                </span>
              </div>
              <Link
                to="/jobs"
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
              >
                <span>Discover Jobs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Assessment Generator Card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 glass-panel p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    <span>Generate Technical Benchmark</span>
                  </h3>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <form onSubmit={handleStartAssessment} className="space-y-4">
                  {/* Claimed Skills Quick Select */}
                  {skillSummary?.claimedSkills?.length > 0 && (
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-2">
                        Target Skills From Resume
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {skillSummary.claimedSkills.map((sk) => {
                          const isVerified = skillSummary.verifiedSkills?.some(
                            (v) => v.skill.toLowerCase() === sk.toLowerCase()
                          );
                          const isSelected = selectedSkill === sk && !customSkill;
                          return (
                            <button
                              key={sk}
                              type="button"
                              onClick={() => {
                                setSelectedSkill(sk);
                                setCustomSkill('');
                              }}
                              className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                                isSelected
                                  ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-xs'
                                  : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                              }`}
                            >
                              {isVerified && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              )}
                              <span>{sk}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Custom Skill Input */}
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Or Custom Technology / Concept
                    </label>
                    <input
                      type="text"
                      value={customSkill}
                      onChange={(e) => setCustomSkill(e.target.value)}
                      placeholder="e.g. Docker, TypeScript, GraphQL, System Design, PostgreSQL..."
                      className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Difficulty & Question Count */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Difficulty
                      </label>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Question Volume
                      </label>
                      <select
                        value={questionCount}
                        onChange={(e) => setQuestionCount(Number(e.target.value))}
                        className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value={3}>3 Questions (Sprint)</option>
                        <option value={5}>5 Questions (Standard)</option>
                        <option value={8}>8 Questions (Deep Dive)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Resume Context
                      </label>
                      <select
                        value={selectedResumeId}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                        className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">General Assessment</option>
                        {resumes.map((r) => (
                          <option key={r._id} value={r._id}>
                            {r.originalName || r.fileName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating Assessment...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Launch Benchmark</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Past Assessment History Card */}
              <div className="glass-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Recent Tests
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {pastAssessments.length}
                  </span>
                </div>

                {pastAssessments.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 space-y-2">
                    <Award className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-700" />
                    <p className="text-xs">No assessments taken</p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                    {pastAssessments.map((a) => {
                      const badge = getScoreBadge(a.score || 0);
                      return (
                        <div
                          key={a._id}
                          onClick={() => handleViewReport(a._id)}
                          className="p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{a.skill}</p>
                            <p className="text-[10px] text-slate-500">
                              {a.difficulty} • {new Date(a.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badge.color}`}
                            >
                              {a.score !== null ? `${a.score}%` : 'In Progress'}
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: ACTIVE ASSESSMENT INTERFACE                      */}
        {/* ======================================================== */}
        {viewState === 'ACTIVE_ASSESSMENT' && activeAssessment && (
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Assessment Progress Header */}
            <div className="glass-panel p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">{activeAssessment.skill}</span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[11px]">
                    {activeAssessment.difficulty}
                  </span>
                </div>
                <span>
                  Question {currentQIndex + 1} of {activeAssessment.questions.length}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-200/50 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 transition-all duration-300"
                  style={{
                    width: `${((currentQIndex + 1) / activeAssessment.questions.length) * 100}%`,
                  }}
                />
              </div>

              {/* Question Navigation Bubbles */}
              <div className="flex items-center gap-1.5 pt-1 overflow-x-auto">
                {activeAssessment.questions.map((q, idx) => {
                  const isAnswered = Boolean(userAnswers[q.id]);
                  const isCurrent = idx === currentQIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentQIndex(idx)}
                      className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : isAnswered
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Question Card */}
            {activeAssessment.questions[currentQIndex] && (
              <div className="glass-panel p-6 sm:p-7 space-y-5">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 mb-2">
                    {activeAssessment.questions[currentQIndex].type?.replace('_', ' ')}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                    {activeAssessment.questions[currentQIndex].prompt}
                  </h3>
                </div>

                {/* Multiple Choice Options */}
                {activeAssessment.questions[currentQIndex].type === 'multiple_choice' &&
                activeAssessment.questions[currentQIndex].options?.length > 0 ? (
                  <div className="space-y-2.5">
                    {activeAssessment.questions[currentQIndex].options.map((opt, optIdx) => {
                      const qId = activeAssessment.questions[currentQIndex].id;
                      const isSelected = userAnswers[qId] === opt;
                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleSelectAnswer(qId, opt)}
                          className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-3 ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-500/10 text-slate-900 dark:text-white shadow-xs'
                              : 'border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-300 dark:border-slate-700'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                          <span>{opt}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Descriptive / Problem Solving Text Area */
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Your Technical Explanation / Code / Solution:
                    </label>
                    <textarea
                      rows={5}
                      value={userAnswers[activeAssessment.questions[currentQIndex].id] || ''}
                      onChange={(e) =>
                        handleSelectAnswer(
                          activeAssessment.questions[currentQIndex].id,
                          e.target.value
                        )
                      }
                      placeholder="Explain your technical rationale, architecture tradeoffs, or problem-solving steps..."
                      className="w-full text-xs font-mono p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                    />
                  </div>
                )}

                {/* Question Navigation Controls */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
                  <button
                    type="button"
                    disabled={currentQIndex === 0}
                    onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>

                  {currentQIndex < activeAssessment.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentQIndex((prev) => prev + 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer shadow-xs"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowConfirmModal(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 cursor-pointer shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Review & Submit</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 3: COMPREHENSIVE VERIFICATION REPORT               */}
        {/* ======================================================== */}
        {viewState === 'REPORT' && completedReport && (
          <div className="space-y-6">
            {/* Score & Proficiency Banner with MetricRing */}
            <div className="glass-panel p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Benchmark Result
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-xs font-semibold text-indigo-500">
                    {completedReport.difficulty}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {completedReport.skill} Verification Report
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {new Date(completedReport.completedAt || completedReport.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <MetricRing
                  score={completedReport.score || 0}
                  size={100}
                  strokeWidth={8}
                  label="Mastery"
                  color={
                    (completedReport.score || 0) >= 80
                      ? 'emerald'
                      : (completedReport.score || 0) >= 60
                      ? 'indigo'
                      : 'rose'
                  }
                />
                <div className="space-y-1 text-center">
                  <div
                    className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${getProficiencyColor(
                      completedReport.proficiencyLevel
                    )}`}
                  >
                    {completedReport.proficiencyLevel}
                  </div>
                  <p className="text-[10px] text-slate-400">Proficiency Tier</p>
                </div>
              </div>
            </div>

            {/* Strengths & Weak Areas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="glass-panel p-5 space-y-3 border-emerald-500/20">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Demonstrated Strengths</span>
                </div>
                <ul className="space-y-2">
                  {completedReport.strengths?.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{str}</span>
                    </li>
                  ))}
                  {(!completedReport.strengths || completedReport.strengths.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No specific strengths captured.</p>
                  )}
                </ul>
              </div>

              <div className="glass-panel p-5 space-y-3 border-rose-500/20">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4" />
                  <span>Identified Knowledge Gaps</span>
                </div>
                <ul className="space-y-2">
                  {completedReport.weaknesses?.map((weak, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{weak}</span>
                    </li>
                  ))}
                  {(!completedReport.weaknesses || completedReport.weaknesses.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No significant gaps noted.</p>
                  )}
                </ul>
              </div>
            </div>

            {/* Recommended Learning Topics */}
            {completedReport.recommendedTopics?.length > 0 && (
              <div className="glass-panel p-5 space-y-3 border-indigo-500/20">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  <span>Recommended Topics to Study Next</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {completedReport.recommendedTopics.map((topic, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Question by Question Detailed Audit */}
            <div className="glass-panel p-6 space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Question-by-Question Audit
              </h4>

              <div className="divide-y divide-slate-200/50 dark:divide-slate-800/50 space-y-4">
                {completedReport.questions?.map((q, idx) => {
                  const ans = completedReport.answers?.find(
                    (a) => String(a.questionId) === String(q.id)
                  );
                  const isCorrect = ans?.isCorrect;

                  return (
                    <div key={q.id} className="pt-4 first:pt-0 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">Q#{idx + 1}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isCorrect
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {isCorrect ? 'Correct' : 'Needs Work'} • {ans?.score || 0}%
                        </span>
                      </div>

                      <p className="text-xs font-bold text-slate-900 dark:text-white">{q.prompt}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                        <div className="p-3 rounded-xl bg-slate-500/5 border border-slate-200/50 dark:border-slate-800/50">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Your Answer:
                          </p>
                          <p className="text-slate-800 dark:text-slate-200 font-medium mt-0.5">
                            {ans?.userAnswer || 'No answer submitted'}
                          </p>
                        </div>

                        <div className="p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/20">
                          <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">
                            Reference Answer:
                          </p>
                          <p className="text-indigo-950 dark:text-indigo-200 font-medium mt-0.5">
                            {q.correctAnswer || 'Reference answer evaluated.'}
                          </p>
                        </div>
                      </div>

                      {ans?.feedback && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 italic pt-1">
                          Feedback: {ans.feedback}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal before Final Submit */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="glass-panel max-w-md w-full p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Submit Assessment?</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                You have answered {Object.keys(userAnswers).length} of{' '}
                {activeAssessment?.questions?.length} questions. Once submitted, answers will be
                evaluated and permanently added to your profile.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Return to Questions
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitAssessment}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Grading...</span>
                    </>
                  ) : (
                    <span>Confirm & Evaluate</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SkillLab;
