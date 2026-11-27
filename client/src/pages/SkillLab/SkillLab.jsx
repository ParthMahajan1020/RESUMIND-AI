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
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import skillAssessmentService from '../../services/skillAssessmentService.js';
import resumeService from '../../services/resumeService.js';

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
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b border-slate-200/80 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold w-fit mb-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Phase 3A: Skill Verification Lab</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Skill Verification Lab
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Don't just claim skills on your resume. Prove your conceptual mastery and practical problem-solving with rigorous AI benchmark assessments.
            </p>
          </div>

          {viewState !== 'SETUP' && (
            <button
              type="button"
              onClick={() => {
                setViewState('SETUP');
                setActiveAssessment(null);
                setCompletedReport(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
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
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Resume Claimed Skills
                  </p>
                  <p className="text-2xl font-extrabold text-slate-800 mt-1">
                    {skillSummary?.totalClaimed || 0}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 text-slate-500">
                  <Code2 className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-indigo-100/80 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
                    Verified Competencies
                  </p>
                  <p className="text-2xl font-extrabold text-indigo-900 mt-1">
                    {skillSummary?.totalVerified || 0}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-emerald-100/80 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                    Assessments Passed
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-900 mt-1">
                    {pastAssessments.filter((a) => (a.score || 0) >= 60).length}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                  <Award className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Cross-Module Workflow Bridge */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {skillSummary?.totalVerified || 0} skills verified. Match your verified proof-of-work against live tech openings.
                </span>
              </div>
              <Link
                to="/jobs"
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs flex items-center gap-1.5 self-end sm:self-auto shrink-0 transition-all cursor-pointer"
              >
                <span>Discover Matching Jobs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Assessment Generator Card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-5">
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">
                    Start a New Skill Assessment
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Generate non-trivial multiple choice and scenario questions calibrated to your chosen depth.
                  </p>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <form onSubmit={handleStartAssessment} className="space-y-4">
                  {/* Claimed Skills Quick Select */}
                  {skillSummary?.claimedSkills?.length > 0 && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Select From Your Resume Claimed Skills
                      </label>
                      <div className="flex flex-wrap gap-2">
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
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs'
                                  : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-white hover:border-slate-300'
                              }`}
                            >
                              {isVerified && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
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
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Or Test Any Custom Technology / Language
                    </label>
                    <input
                      type="text"
                      value={customSkill}
                      onChange={(e) => setCustomSkill(e.target.value)}
                      placeholder="e.g. Docker, TypeScript, GraphQL, System Design, PostgreSQL..."
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Difficulty & Question Count */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Difficulty Level
                      </label>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Question Count
                      </label>
                      <select
                        value={questionCount}
                        onChange={(e) => setQuestionCount(Number(e.target.value))}
                        className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                      >
                        <option value={3}>3 Questions (Quick Sprint)</option>
                        <option value={5}>5 Questions (Standard Benchmark)</option>
                        <option value={8}>8 Questions (In-Depth Review)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Resume Context (Optional)
                      </label>
                      <select
                        value={selectedResumeId}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                        className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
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
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-sm disabled:opacity-50 transition-all"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Generating Technical Questions...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>Start Verification Assessment</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Past Assessment History Card */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Completed Assessments
                  </h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {pastAssessments.length}
                  </span>
                </div>

                {pastAssessments.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 space-y-2">
                    <Award className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs">No assessments taken yet.</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                    {pastAssessments.map((a) => {
                      const badge = getScoreBadge(a.score || 0);
                      return (
                        <div
                          key={a._id}
                          onClick={() => handleViewReport(a._id)}
                          className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all cursor-pointer flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{a.skill}</p>
                            <p className="text-[11px] text-slate-500">
                              {a.difficulty} • {new Date(a.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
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
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Assessment Progress Header */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="text-indigo-600 font-extrabold">{activeAssessment.skill}</span>
                  <span className="text-slate-300">•</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]">
                    {activeAssessment.difficulty}
                  </span>
                </div>
                <span>
                  Question {currentQIndex + 1} of {activeAssessment.questions.length}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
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
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 mb-2">
                    {activeAssessment.questions[currentQIndex].type?.replace('_', ' ')}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                    {activeAssessment.questions[currentQIndex].prompt}
                  </h3>
                </div>

                {/* Multiple Choice Options */}
                {activeAssessment.questions[currentQIndex].type === 'multiple_choice' &&
                activeAssessment.questions[currentQIndex].options?.length > 0 ? (
                  <div className="space-y-3">
                    {activeAssessment.questions[currentQIndex].options.map((opt, optIdx) => {
                      const qId = activeAssessment.questions[currentQIndex].id;
                      const isSelected = userAnswers[qId] === opt;
                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleSelectAnswer(qId, opt)}
                          className={`p-4 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-3 ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 shadow-xs'
                              : 'border-slate-200 bg-slate-50/40 text-slate-700 hover:bg-white hover:border-slate-300'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span>{opt}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Descriptive / Problem Solving Text Area */
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Your Technical Explanation / Code / Solution:
                    </label>
                    <textarea
                      rows={6}
                      value={userAnswers[activeAssessment.questions[currentQIndex].id] || ''}
                      onChange={(e) =>
                        handleSelectAnswer(
                          activeAssessment.questions[currentQIndex].id,
                          e.target.value
                        )
                      }
                      placeholder="Explain your technical rationale, architecture tradeoffs, or problem-solving steps..."
                      className="w-full text-xs font-mono p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                    />
                  </div>
                )}

                {/* Question Navigation Controls */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={currentQIndex === 0}
                    onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  {currentQIndex < activeAssessment.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentQIndex((prev) => prev + 1)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-sm"
                    >
                      <span>Next Question</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowConfirmModal(true)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer shadow-sm"
                    >
                      <Check className="w-4 h-4" />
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
            {/* Score & Proficiency Banner */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Skill Benchmark Result
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs font-bold text-indigo-600">
                    {completedReport.difficulty} Difficulty
                  </span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {completedReport.skill} Verification Report
                </h3>
                <p className="text-xs text-slate-500">
                  Completed on {new Date(completedReport.completedAt || completedReport.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {completedReport.score}%
                  </span>
                  <p className="text-[11px] font-semibold text-slate-400">Assessment Score</p>
                </div>
                <div
                  className={`px-4 py-2 rounded-xl border text-xs font-extrabold uppercase tracking-wider ${getProficiencyColor(
                    completedReport.proficiencyLevel
                  )}`}
                >
                  {completedReport.proficiencyLevel} Proficiency
                </div>
              </div>
            </div>

            {/* Strengths & Weak Areas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-emerald-100/80 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Demonstrated Strengths</span>
                </div>
                <ul className="space-y-2">
                  {completedReport.strengths?.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{str}</span>
                    </li>
                  ))}
                  {(!completedReport.strengths || completedReport.strengths.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No specific strengths captured.</p>
                  )}
                </ul>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-rose-100/80 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span>Identified Knowledge Gaps</span>
                </div>
                <ul className="space-y-2">
                  {completedReport.weaknesses?.map((weak, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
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
              <div className="bg-white rounded-2xl p-6 border border-indigo-100/80 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs uppercase tracking-wider">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <span>Recommended Topics to Study Next</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {completedReport.recommendedTopics.map((topic, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 border border-indigo-200 text-indigo-800"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Question by Question Detailed Audit */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                Question-by-Question Evaluation
              </h4>

              <div className="divide-y divide-slate-100 space-y-4">
                {completedReport.questions?.map((q, idx) => {
                  const ans = completedReport.answers?.find(
                    (a) => String(a.questionId) === String(q.id)
                  );
                  const isCorrect = ans?.isCorrect;

                  return (
                    <div key={q.id} className="pt-4 first:pt-0 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500">Question #{idx + 1}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isCorrect
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {isCorrect ? 'Correct' : 'Needs Work'} • {ans?.score || 0}%
                        </span>
                      </div>

                      <p className="text-xs font-bold text-slate-900">{q.prompt}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Your Submitted Answer:
                          </p>
                          <p className="text-slate-800 font-medium mt-0.5">
                            {ans?.userAnswer || 'No answer submitted'}
                          </p>
                        </div>

                        <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-200">
                          <p className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                            Correct / Reference Answer:
                          </p>
                          <p className="text-indigo-950 font-medium mt-0.5">
                            {q.correctAnswer || 'Reference answer evaluated.'}
                          </p>
                        </div>
                      </div>

                      {ans?.feedback && (
                        <p className="text-[11px] text-slate-500 italic pt-1">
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-slate-200">
              <h3 className="text-base font-bold text-slate-900">Submit Assessment?</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                You have answered {Object.keys(userAnswers).length} of{' '}
                {activeAssessment?.questions?.length} questions. Once submitted, your answers will be
                evaluated by the AI benchmark engine and saved permanently to your profile.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Return to Questions
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitAssessment}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Grading Answers...</span>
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
