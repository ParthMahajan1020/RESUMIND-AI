import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileText,
  Mail,
  Send,
  HelpCircle,
  Sparkles,
  Copy,
  Check,
  Loader2,
  Trash2,
  Layers,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { applicationAssistantService } from '../../services/applicationAssistantService.js';
import resumeService from '../../services/resumeService.js';
import { jobService } from '../../services/jobService.js';

export const ApplicationAssistant = () => {
  const [searchParams] = useSearchParams();
  const preselectedJobId = searchParams.get('jobId');

  // Sub-tool tabs: 'COVER_LETTER' | 'OUTREACH' | 'EMAIL' | 'QUESTIONS' | 'DOCUMENTS'
  const [activeTool, setActiveTool] = useState('COVER_LETTER');

  // Shared context states
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [targetCompany, setTargetCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  // Tool 1: Cover Letter
  const [clTone, setClTone] = useState('professional');
  const [clApplicationType, setClApplicationType] = useState('full_time');
  const [editedCoverLetter, setEditedCoverLetter] = useState('');

  // Tool 2: Outreach
  const [outreachType, setOutreachType] = useState('linkedin_connection');
  const [outreachTone, setOutreachTone] = useState('concise');
  const [outreachRecipient, setOutreachRecipient] = useState('Recruiter');
  const [outreachResult, setOutreachResult] = useState(null);

  // Tool 3: Email
  const [emailResult, setEmailResult] = useState(null);

  // Tool 4: Question Assistant
  const [selectedQuestion, setSelectedQuestion] = useState('Tell me about yourself and your background.');
  const [customQuestion, setCustomQuestion] = useState('');
  const [questionResult, setQuestionResult] = useState(null);

  // Tool 5: Saved Documents
  const [savedDocs, setSavedDocs] = useState([]);

  // Loading & Copy notification
  const [isLoading, setIsLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      (resumeService.getAllResumes ? resumeService.getAllResumes() : resumeService.getHistory()).catch(() => ({ resumes: [] })),
      applicationAssistantService.getDocuments().catch(() => ({ documents: [] })),
      preselectedJobId ? jobService.getJobById(preselectedJobId).catch(() => null) : Promise.resolve(null),
    ])
      .then(([resumesData, docsData, jobData]) => {
        if (!isMounted) return;
        const rList = resumesData?.resumes || [];
        setResumes(rList);
        if (rList.length > 0 && !selectedResumeId) setSelectedResumeId(rList[0]._id);
        setSavedDocs(docsData?.documents || []);

        if (jobData?.job) {
          setTargetRole(jobData.job.title || '');
          setTargetCompany(jobData.job.company || '');
          setJobDescription(jobData.job.description || '');
        }
      })
      .catch((err) => {
        console.error('Failed to load application assistant data:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [preselectedJobId, selectedResumeId]);

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // 1. Generate Cover Letter
  const handleGenerateCoverLetter = async () => {
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const res = await applicationAssistantService.generateCoverLetter({
        resumeId: selectedResumeId || undefined,
        targetRole,
        targetCompany,
        applicationType: clApplicationType,
        tone: clTone,
        jobDescription,
      });
      if (res.success && res.coverLetter) {
        setEditedCoverLetter(res.coverLetter.fullLetterText);
        if (res.document) setSavedDocs((prev) => [res.document, ...prev]);
        setStatusMessage({ type: 'success', text: 'Cover letter generated & saved to documents' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || err.message });
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Generate Outreach
  const handleGenerateOutreach = async () => {
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const res = await applicationAssistantService.generateOutreach({
        resumeId: selectedResumeId || undefined,
        outreachType,
        targetRole,
        targetCompany,
        tone: outreachTone,
        recipientRole: outreachRecipient,
      });
      if (res.success && res.outreach) {
        setOutreachResult(res.outreach);
        if (res.document) setSavedDocs((prev) => [res.document, ...prev]);
        setStatusMessage({ type: 'success', text: 'Outreach message drafted & saved' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || err.message });
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Generate Email
  const handleGenerateEmail = async () => {
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const res = await applicationAssistantService.generateEmail({
        resumeId: selectedResumeId || undefined,
        targetRole,
        targetCompany,
        jobDescription,
      });
      if (res.success && res.email) {
        setEmailResult(res.email);
        if (res.document) setSavedDocs((prev) => [res.document, ...prev]);
        setStatusMessage({ type: 'success', text: 'Application email drafted' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || err.message });
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Generate Answer
  const handleGenerateAnswer = async () => {
    const questionText = customQuestion.trim() || selectedQuestion;
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const res = await applicationAssistantService.generateAnswer({
        resumeId: selectedResumeId || undefined,
        question: questionText,
        targetRole,
        targetCompany,
      });
      if (res.success && res.answer) {
        setQuestionResult(res.answer);
        if (res.document) setSavedDocs((prev) => [res.document, ...prev]);
        setStatusMessage({ type: 'success', text: 'Screening answer generated' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || err.message });
    } finally {
      setIsLoading(false);
    }
  };

  // 5. Tailor Resume
  const handleTailorResume = async () => {
    if (!jobDescription.trim()) {
      alert('Please provide a job description to tailor your resume.');
      return;
    }
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const res = await applicationAssistantService.tailorResume({
        resumeId: selectedResumeId || undefined,
        targetRole,
        jobDescription,
      });
      if (res.success) {
        setStatusMessage({
          type: 'success',
          text: `Tailored version "${res.version?.versionName}" created in Resume Studio`,
        });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || err.message });
    } finally {
      setIsLoading(false);
    }
  };

  // Delete saved doc
  const handleDeleteDoc = async (id) => {
    if (!window.confirm('Delete this application document?')) return;
    try {
      await applicationAssistantService.deleteDocument(id);
      setSavedDocs((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      console.error('Delete doc error:', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" /> Application AI
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Outreach & Assets</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">Application Assistant</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Draft role-specific materials rooted in your actual verified background.
            </p>
          </div>
        </div>

        {/* Global Context Bar */}
        <div className="glass-panel rounded-2xl p-4 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="base-resume-select" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              Base Resume
            </label>
            <select
              id="base-resume-select"
              aria-label="Base Resume"
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              {resumes.length === 0 ? (
                <option value="">No resumes uploaded</option>
              ) : (
                resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.fileName || r.originalName || 'Untitled Resume'}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label htmlFor="target-role-assistant" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              Target Role
            </label>
            <input
              id="target-role-assistant"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Full Stack Developer"
              className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="target-company-assistant" className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              Target Company
            </label>
            <input
              id="target-company-assistant"
              type="text"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              placeholder="e.g. Stripe, Linear"
              className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
        </div>

        {/* Notification Banner */}
        {statusMessage && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center justify-between border ${
              statusMessage.type === 'error'
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <span>{statusMessage.text}</span>
            <button type="button" onClick={() => setStatusMessage(null)} className="text-xs font-bold underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Sub-tool Nav Pills */}
        <div className="flex gap-2 border-b border-slate-200/80 dark:border-white/10 pb-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTool('COVER_LETTER')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'COVER_LETTER'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'glass-panel text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Cover Letter
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('OUTREACH')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'OUTREACH'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'glass-panel text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            <Send className="w-3.5 h-3.5" /> Recruiter Pitch
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('EMAIL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'EMAIL'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'glass-panel text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            <Mail className="w-3.5 h-3.5" /> Application Email
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('QUESTIONS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'QUESTIONS'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'glass-panel text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> Screen Answers
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('DOCUMENTS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'DOCUMENTS'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'glass-panel text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Documents ({savedDocs.length})
          </button>
        </div>

        {/* 1. COVER LETTER TOOL */}
        {activeTool === 'COVER_LETTER' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-indigo-500" /> Configuration
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cl-tone-select" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Tone</label>
                  <select
                    id="cl-tone-select"
                    aria-label="Tone"
                    value={clTone}
                    onChange={(e) => setClTone(e.target.value)}
                    className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="professional">Professional</option>
                    <option value="friendly">Warm & Engaging</option>
                    <option value="concise">Concise & Direct</option>
                    <option value="enthusiastic">High Energy</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="cl-app-type-select" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Type</label>
                  <select
                    id="cl-app-type-select"
                    aria-label="Application Type"
                    value={clApplicationType}
                    onChange={(e) => setClApplicationType(e.target.value)}
                    className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="full_time">Full-Time</option>
                    <option value="internship">Internship</option>
                    <option value="graduate">New Grad</option>
                    <option value="custom">Contract</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cl-jd-textarea" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Job Description</label>
                <textarea
                  id="cl-jd-textarea"
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste target job description to match skills and mission..."
                  className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleGenerateCoverLetter}
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs shadow-xs hover:from-indigo-700 hover:to-violet-700 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Generate Letter
                </button>

                <button
                  type="button"
                  onClick={handleTailorResume}
                  disabled={isLoading}
                  className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-medium text-xs transition cursor-pointer"
                  title="Tailor resume and save as a new version in Resume Studio"
                >
                  Tailor Resume
                </button>
              </div>
            </div>

            {/* Output */}
            <div className="glass-panel-elevated rounded-2xl p-5 shadow-xs space-y-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Letter Output</h3>
                {editedCoverLetter && (
                  <button
                    type="button"
                    onClick={() => handleCopy(editedCoverLetter, 'cl')}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition cursor-pointer"
                  >
                    {copiedKey === 'cl' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'cl' ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>

              {!editedCoverLetter ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  Generated cover letter will render here.
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    rows={13}
                    value={editedCoverLetter}
                    onChange={(e) => setEditedCoverLetter(e.target.value)}
                    className="w-full text-xs font-sans leading-relaxed border border-slate-200/80 dark:border-white/10 rounded-xl p-3.5 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{editedCoverLetter.trim().split(/\s+/).length} words</span>
                    <span className="text-emerald-500 font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Auto-saved in Documents
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. RECRUITER OUTREACH TOOL */}
        {activeTool === 'OUTREACH' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Send className="w-3.5 h-3.5 text-indigo-500" /> Outreach Settings
              </h3>

              <div>
                <label htmlFor="outreach-purpose-select" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Goal</label>
                <select
                  id="outreach-purpose-select"
                  aria-label="Message Purpose"
                  value={outreachType}
                  onChange={(e) => setOutreachType(e.target.value)}
                  className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="linkedin_connection">LinkedIn Connection Note (&lt;300 chars)</option>
                  <option value="recruiter_intro">Recruiter Direct Pitch</option>
                  <option value="internship_inquiry">Hiring Manager Inquiry</option>
                  <option value="application_followup">Application Follow-up</option>
                  <option value="referral_request">Employee Referral Request</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="outreach-tone-select" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Tone</label>
                  <select
                    id="outreach-tone-select"
                    aria-label="Tone"
                    value={outreachTone}
                    onChange={(e) => setOutreachTone(e.target.value)}
                    className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="concise">Concise & Direct</option>
                    <option value="professional">Professional</option>
                    <option value="friendly">Warm</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="outreach-recipient-input" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Target</label>
                  <input
                    id="outreach-recipient-input"
                    type="text"
                    value={outreachRecipient}
                    onChange={(e) => setOutreachRecipient(e.target.value)}
                    placeholder="e.g. Lead Recruiter"
                    className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerateOutreach}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs shadow-xs hover:from-indigo-700 hover:to-violet-700 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Draft Message
              </button>
            </div>

            <div className="glass-panel-elevated rounded-2xl p-5 shadow-xs space-y-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Outreach Preview</h3>
                {outreachResult && (
                  <button
                    type="button"
                    onClick={() => handleCopy(outreachResult.messageText, 'outreach')}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition cursor-pointer"
                  >
                    {copiedKey === 'outreach' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'outreach' ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>

              {!outreachResult ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  Your tailored outreach message will appear here.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-white/10 text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line font-sans">
                    {outreachResult.messageText}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{outreachResult.characterCount} chars ({outreachResult.suggestedPlatform})</span>
                    {outreachResult.characterCount <= 300 && (
                      <span className="text-emerald-500 font-semibold">✓ Fits LinkedIn Note</span>
                    )}
                  </div>

                  {outreachResult.tips?.length > 0 && (
                    <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20 text-[11px] text-indigo-600 dark:text-indigo-300 space-y-1">
                      <p className="font-semibold">Strategy:</p>
                      {outreachResult.tips.map((t, idx) => (
                        <p key={idx}>• {t}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. APPLICATION EMAIL TOOL */}
        {activeTool === 'EMAIL' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-500" /> Direct Application Email
              </h3>

              <div>
                <label htmlFor="email-jd-textarea" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Role Summary</label>
                <textarea
                  id="email-jd-textarea"
                  rows={5}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste details of the role..."
                  className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleGenerateEmail}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs shadow-xs hover:from-indigo-700 hover:to-violet-700 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Draft Email
              </button>
            </div>

            <div className="glass-panel-elevated rounded-2xl p-5 shadow-xs space-y-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Email Draft</h3>
                {emailResult && (
                  <button
                    type="button"
                    onClick={() => handleCopy(emailResult.fullEmailText, 'email')}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition cursor-pointer"
                  >
                    {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'email' ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>

              {!emailResult ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  Subject line and formatted email will render here.
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="p-2.5 bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-white/10 rounded-lg">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Subject</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{emailResult.subject}</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-white/10 leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line font-sans">
                    {emailResult.fullEmailText}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. SCREENING QUESTION ASSISTANT */}
        {activeTool === 'QUESTIONS' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-500" /> Screening Question Helper
              </h3>

              <div>
                <label htmlFor="common-q-select" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Standard Prompt</label>
                <select
                  id="common-q-select"
                  aria-label="Common Application Prompts"
                  value={selectedQuestion}
                  onChange={(e) => {
                    setSelectedQuestion(e.target.value);
                    setCustomQuestion('');
                  }}
                  className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="Tell me about yourself and your background.">Tell me about yourself</option>
                  <option value="Why should we hire you over other candidates?">Why should we hire you?</option>
                  <option value="Why do you want to join our company?">Why do you want to join this company?</option>
                  <option value="Describe your strongest technical project and your specific contributions.">Describe your strongest project</option>
                  <option value="What are your greatest professional strengths and technical areas for growth?">Greatest strengths and growth areas</option>
                </select>
              </div>

              <div>
                <label htmlFor="custom-q-input" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Custom Prompt</label>
                <textarea
                  id="custom-q-input"
                  rows={3}
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="Paste question from job application..."
                  className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleGenerateAnswer}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs shadow-xs hover:from-indigo-700 hover:to-violet-700 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Generate Answer
              </button>
            </div>

            <div className="glass-panel-elevated rounded-2xl p-5 shadow-xs space-y-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Tailored Answer</h3>
                {questionResult && (
                  <button
                    type="button"
                    onClick={() => handleCopy(questionResult.answerText, 'ans')}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition cursor-pointer"
                  >
                    {copiedKey === 'ans' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'ans' ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>

              {!questionResult ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  Your structured response tailored to your background will appear here.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-2.5 rounded-lg bg-indigo-500/5 border border-indigo-500/20 text-[11px] text-indigo-600 dark:text-indigo-300 flex items-center justify-between">
                    <span>Framework: <strong className="font-bold">{questionResult.frameworkUsed}</strong></span>
                    <span className="text-[10px] italic">{questionResult.coachingTip}</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-white/10 text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line font-sans">
                    {questionResult.answerText}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 5. SAVED DOCUMENTS */}
        {activeTool === 'DOCUMENTS' && (
          <div className="space-y-3">
            {savedDocs.length === 0 ? (
              <div className="glass-panel text-center py-16 rounded-2xl">
                <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-2">No documents archived yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Generate cover letters, pitches, or answers to save them here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedDocs.map((doc) => (
                  <div key={doc._id} className="glass-panel rounded-2xl p-4.5 shadow-xs space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 uppercase">
                          {doc.documentType?.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Recently'}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{doc.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mt-1 leading-relaxed font-sans">
                        {doc.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-white/5">
                      <button
                        type="button"
                        onClick={() => handleCopy(doc.content, doc._id)}
                        className="px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === doc._id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedKey === doc._id ? 'Copied' : 'Copy'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDoc(doc._id)}
                        className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
                        title="Delete"
                        aria-label="Delete document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ApplicationAssistant;
