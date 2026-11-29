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
  Mic,
  MicOff,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import interviewService from '../../services/interviewService.js';
import resumeService from '../../services/resumeService.js';
import jobMatchService from '../../services/jobMatchService.js';
import { MetricRing } from '../../components/visual/MetricRing.jsx';
import { AudioWaveVisualizer } from '../../components/visual/AudioWaveVisualizer.jsx';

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
  const [isListening, setIsListening] = useState(false);

  // Toggle voice recognition
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your response.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setCurrentAnswer((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
        }
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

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
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-slate-200/60 dark:border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold w-fit mb-1.5">
              <Mic className="w-3.5 h-3.5 text-indigo-500" />
              <span>AI Bar Raiser Simulation</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              AI Interview Room
            </h1>
          </div>

          {viewState !== 'SETUP' && (
            <button
              type="button"
              onClick={() => {
                setViewState('SETUP');
                setActiveInterview(null);
                setCompletedReport(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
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
            <div className="lg:col-span-2 glass-panel p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Video className="w-4 h-4 text-indigo-500" />
                  <span>Configure Simulation</span>
                </h3>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleStartInterview} className="space-y-4">
                {/* Target Role Selector */}
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-2">
                    Target Role
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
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
                        className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                          targetRole === role && !customRole
                            ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-xs'
                            : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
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
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Experience Level & Type & Difficulty */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Experience
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Entry-Level">Entry-Level (0-2 yrs)</option>
                      <option value="Mid-Level">Mid-Level (2-5 yrs)</option>
                      <option value="Senior">Senior (5-8 yrs)</option>
                      <option value="Lead / Staff">Lead / Staff (8+ yrs)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Type
                    </label>
                    <select
                      value={interviewType}
                      onChange={(e) => setInterviewType(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Technical">Technical (Coding & Arch)</option>
                      <option value="Behavioral">Behavioral (STAR Method)</option>
                      <option value="Resume-Based">Resume & Project Deep Dive</option>
                      <option value="HR">HR & Cultural Fit</option>
                      <option value="Mixed">Mixed Comprehensive</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Difficulty
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Easy">Easy (Conversational)</option>
                      <option value="Moderate">Moderate (Standard)</option>
                      <option value="Hard">Hard (FAANG Bar Raiser)</option>
                    </select>
                  </div>
                </div>

                {/* Question Count & Contexts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Question Count
                    </label>
                    <select
                      value={targetQuestionCount}
                      onChange={(e) => setTargetQuestionCount(Number(e.target.value))}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value={3}>3 Questions (Quick Practice)</option>
                      <option value={5}>5 Questions (Standard)</option>
                      <option value={8}>8 Questions (Full Loop)</option>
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
                      <option value="">General Interview</option>
                      {resumes.map((r) => (
                        <option key={r._id} value={r._id}>
                          {r.originalName || r.fileName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Target Job Context
                    </label>
                    <select
                      value={selectedJobMatchId}
                      onChange={(e) => setSelectedJobMatchId(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isStarting}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm cursor-pointer disabled:opacity-50 transition-all"
                  >
                    {isStarting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Initializing Room...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Enter Interview Room</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Past Interview History */}
            <div className="glass-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Past Sessions
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {pastInterviews.length}
                </span>
              </div>

              {pastInterviews.length === 0 ? (
                <div className="py-8 text-center text-slate-400 space-y-2">
                  <Video className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-700" />
                  <p className="text-xs">No mock interviews completed</p>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                  {pastInterviews.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => handleViewReport(item._id)}
                      className="p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {item.targetRole}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {item.interviewType} • {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.overallScore !== null ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getScoreColor(
                              item.overallScore
                            )}`}
                          >
                            {item.overallScore}%
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-600">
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
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Session Status Header with AudioWaveVisualizer */}
            <div className="glass-panel p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {activeInterview.targetRole}
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    {activeInterview.interviewType} • Q{activeInterview.currentQuestionIndex + 1} of{' '}
                    {activeInterview.targetQuestionCount}
                  </p>
                </div>
              </div>

              {/* Real-time Voice Audio Visualizer */}
              <div className="hidden sm:block">
                <AudioWaveVisualizer isSpeaking={isListening || isSubmittingAnswer} />
              </div>

              <button
                type="button"
                onClick={() => handleCompleteEvaluation()}
                disabled={isCompleting}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                {isCompleting ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Evaluating...
                  </span>
                ) : (
                  <span>Conclude</span>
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
                      <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-xs text-xs font-bold">
                        AI
                      </div>
                      <div className="glass-panel p-4 max-w-2xl text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium space-y-1">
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
                        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 max-w-2xl text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                          <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mb-1">
                            Your Response
                          </p>
                          <p className="whitespace-pre-wrap">{exch.candidateAnswer}</p>
                        </div>
                        <div className="w-7 h-7 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 font-bold text-xs">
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
                <div className="glass-panel p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Draft Your Response</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={toggleListening}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          isListening
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-indigo-600'
                        }`}
                        title={isListening ? 'Stop voice recording' : 'Dictate answer with microphone'}
                      >
                        {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                        <span>{isListening ? 'Listening...' : 'Voice Dictate'}</span>
                      </button>
                      <span className="text-[10px] text-slate-400">
                        {currentAnswer.length} chars
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handleAnswerSubmit} className="space-y-3">
                    <textarea
                      rows={4}
                      value={currentAnswer}
                      onChange={(e) => setCurrentAnswer(e.target.value)}
                      placeholder="Structure response: context, technical approach, tradeoffs, outcome..."
                      className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                      required
                    />

                    <div className="flex items-center justify-end">
                      <button
                        type="submit"
                        disabled={isSubmittingAnswer || !currentAnswer.trim()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 cursor-pointer shadow-sm disabled:opacity-50 transition-all"
                      >
                        {isSubmittingAnswer ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Evaluating Response...</span>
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
            {/* Simulation Disclaimer Banner */}
            <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/60 text-xs text-indigo-700 dark:text-indigo-300 flex items-center justify-between gap-3">
              <span>⚡ <strong>AI Simulation Notice:</strong> This interview debrief is a synthetic benchmark designed for practice preparation and does not constitute an official employer hiring decision.</span>
              <span className="px-2 py-0.5 rounded-md font-bold text-[10px] uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 shrink-0">Practice Mode</span>
            </div>

            {/* Executive Score Card with MetricRing */}
            <div className="glass-panel p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <span>Bar Raiser Debrief</span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-indigo-500">{completedReport.interviewType}</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {completedReport.targetRole} Assessment Report
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {new Date(completedReport.completedAt || completedReport.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <MetricRing
                  score={completedReport.overallScore || completedReport.evaluation?.overallScore || 70}
                  size={100}
                  strokeWidth={8}
                  label="Rating"
                  color={
                    (completedReport.overallScore || 70) >= 80
                      ? 'emerald'
                      : (completedReport.overallScore || 70) >= 60
                      ? 'indigo'
                      : 'rose'
                  }
                />
                <div className="space-y-1 text-center">
                  <div
                    className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${getScoreColor(
                      completedReport.overallScore || completedReport.evaluation?.overallScore || 70
                    )}`}
                  >
                    {(completedReport.overallScore || 70) >= 75 ? 'Recommended Pass' : 'Needs Practice'}
                  </div>
                  <p className="text-[10px] text-slate-400">Bar Raiser Verdict</p>
                </div>
              </div>
            </div>

            {/* Pillar Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-panel p-4 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Technical Depth
                </span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {completedReport.evaluation?.technicalScore || 70}%
                </p>
                <div className="w-full bg-slate-200/50 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-indigo-500 h-1.5 rounded-full"
                    style={{ width: `${completedReport.evaluation?.technicalScore || 70}%` }}
                  />
                </div>
              </div>

              <div className="glass-panel p-4 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Communication
                </span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {completedReport.evaluation?.communicationScore || 75}%
                </p>
                <div className="w-full bg-slate-200/50 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-cyan-500 h-1.5 rounded-full"
                    style={{ width: `${completedReport.evaluation?.communicationScore || 75}%` }}
                  />
                </div>
              </div>

              <div className="glass-panel p-4 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Problem Solving
                </span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {completedReport.evaluation?.problemSolvingScore || 72}%
                </p>
                <div className="w-full bg-slate-200/50 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-purple-500 h-1.5 rounded-full"
                    style={{ width: `${completedReport.evaluation?.problemSolvingScore || 72}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Summary */}
            {completedReport.evaluation?.summary && (
              <div className="glass-panel p-5 border-indigo-500/20 space-y-1">
                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">
                  Executive Assessment
                </p>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {completedReport.evaluation.summary}
                </p>
              </div>
            )}

            {/* Strong vs Weak Answers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="glass-panel p-5 space-y-3 border-emerald-500/20">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Strengths Observed</span>
                </div>
                <ul className="space-y-2">
                  {completedReport.evaluation?.strongAnswers?.map((ans, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{ans}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-panel p-5 space-y-3 border-rose-500/20">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4" />
                  <span>Growth Areas</span>
                </div>
                <ul className="space-y-2">
                  {completedReport.evaluation?.weakAnswers?.map((ans, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{ans}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Cross-Module Workflow Bridge */}
            <div className="p-3.5 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  Target weaknesses identified. Turn these growth areas into prioritized milestones in your Career Roadmap.
                </span>
              </div>
              <Link
                to="/career-roadmap"
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
              >
                <span>Update Roadmap</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Model Improved Answers Suggestions */}
            {completedReport.evaluation?.suggestedImprovedAnswers?.length > 0 && (
              <div className="glass-panel p-6 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>Model Answers</span>
                </h4>

                <div className="space-y-3">
                  {completedReport.evaluation.suggestedImprovedAnswers.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50 space-y-2.5"
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-white">Q: {item.question}</p>
                      {item.candidateResponse && (
                        <div className="p-2.5 rounded-lg bg-slate-500/5 text-xs text-slate-600 dark:text-slate-400">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                            Your Answer:
                          </span>
                          "{item.candidateResponse}"
                        </div>
                      )}
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-0.5">
                          Better Response:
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
