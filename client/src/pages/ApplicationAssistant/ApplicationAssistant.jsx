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
        setStatusMessage({ type: 'success', text: 'Cover letter generated and saved to documents!' });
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
        setStatusMessage({ type: 'success', text: 'Outreach message drafted and saved!' });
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
        setStatusMessage({ type: 'success', text: 'Application email drafted!' });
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
        setStatusMessage({ type: 'success', text: 'Question response generated!' });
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
          text: `Tailored version "${res.version?.versionName}" saved into Resume Studio!`,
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
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 font-semibold text-xs border border-indigo-100 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Module 4C
              </span>
              <span className="text-xs text-slate-500 font-medium">Application Intelligence</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">AI Application Assistant</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Draft role-specific cover letters, outreach notes, and screening responses rooted in your real background.
            </p>
          </div>
        </div>

        {/* Global Context Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="base-resume-select" className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Base Resume</label>
            <select
              id="base-resume-select"
              aria-label="Base Resume"
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-slate-50 text-slate-800"
            >
              {resumes.length === 0 ? (
                <option value="">No resumes uploaded yet</option>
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
            <label htmlFor="target-role-assistant" className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Target Role</label>
            <input
              id="target-role-assistant"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Full Stack Developer"
              className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-slate-50 text-slate-800"
            />
          </div>

          <div>
            <label htmlFor="target-company-assistant" className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Target Company</label>
            <input
              id="target-company-assistant"
              type="text"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              placeholder="e.g. Stripe / Google / Acme"
              className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-slate-50 text-slate-800"
            />
          </div>
        </div>

        {/* Notification Banner */}
        {statusMessage && (
          <div
            className={`p-3.5 rounded-xl text-xs flex items-center justify-between border ${
              statusMessage.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            <span>{statusMessage.text}</span>
            <button type="button" onClick={() => setStatusMessage(null)} className="text-xs font-bold underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {/* Sub-tool Nav Pills */}
        <div className="flex gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTool('COVER_LETTER')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'COVER_LETTER'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Cover Letter
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('OUTREACH')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'OUTREACH'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Send className="w-3.5 h-3.5" /> Recruiter Outreach
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('EMAIL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'EMAIL'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" /> Application Email
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('QUESTIONS')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'QUESTIONS'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> Screening Answers
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('DOCUMENTS')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              activeTool === 'DOCUMENTS'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Saved Documents ({savedDocs.length})
          </button>
        </div>

        {/* 1. COVER LETTER TOOL */}
        {activeTool === 'COVER_LETTER' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Form */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" /> Cover Letter Configuration
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cl-tone-select" className="block text-xs font-semibold text-slate-700 mb-1">Tone</label>
                  <select
                    id="cl-tone-select"
                    aria-label="Tone"
                    value={clTone}
                    onChange={(e) => setClTone(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-white"
                  >
                    <option value="professional">Professional & Polished</option>
                    <option value="friendly">Warm & Engaging</option>
                    <option value="concise">Concise & Direct</option>
                    <option value="enthusiastic">High Energy / Passionate</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="cl-app-type-select" className="block text-xs font-semibold text-slate-700 mb-1">Application Type</label>
                  <select
                    id="cl-app-type-select"
                    aria-label="Application Type"
                    value={clApplicationType}
                    onChange={(e) => setClApplicationType(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-white"
                  >
                    <option value="full_time">Full-Time Role</option>
                    <option value="internship">Internship Opportunity</option>
                    <option value="graduate">Graduate / New Grad</option>
                    <option value="custom">Contract / Custom</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cl-jd-textarea" className="block text-xs font-semibold text-slate-700 mb-1">Job Description (Optional)</label>
                <textarea
                  id="cl-jd-textarea"
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the target job description to match company mission and role requirements..."
                  className="w-full text-xs border border-slate-200 rounded-xl p-3"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleGenerateCoverLetter}
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs shadow-md shadow-indigo-500/20 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Generate AI Cover Letter
                </button>

                <button
                  type="button"
                  onClick={handleTailorResume}
                  disabled={isLoading}
                  className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs transition cursor-pointer"
                  title="Tailor resume and save as a new version in Resume Studio"
                >
                  Tailor Resume Version
                </button>
              </div>
            </div>

            {/* Output */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Generated Cover Letter</h3>
                {editedCoverLetter && (
                  <button
                    type="button"
                    onClick={() => handleCopy(editedCoverLetter, 'cl')}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition cursor-pointer"
                  >
                    {copiedKey === 'cl' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'cl' ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>

              {!editedCoverLetter ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  Your generated cover letter will appear here ready to review, edit, or copy.
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    rows={14}
                    value={editedCoverLetter}
                    onChange={(e) => setEditedCoverLetter(e.target.value)}
                    className="w-full text-xs font-sans leading-relaxed border border-slate-200 rounded-xl p-4 bg-slate-50/50 text-slate-800 focus:outline-none"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{editedCoverLetter.trim().split(/\s+/).length} words</span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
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
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Send className="w-4 h-4 text-indigo-600" /> Outreach Message Setup
              </h3>

              <div>
                <label htmlFor="outreach-purpose-select" className="block text-xs font-semibold text-slate-700 mb-1">Message Purpose</label>
                <select
                  id="outreach-purpose-select"
                  aria-label="Message Purpose"
                  value={outreachType}
                  onChange={(e) => setOutreachType(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white"
                >
                  <option value="linkedin_connection">LinkedIn Connection Request (Strict limit &lt;300 chars)</option>
                  <option value="recruiter_intro">Recruiter Introduction & Pitch</option>
                  <option value="internship_inquiry">Internship Inquiry to Hiring Manager</option>
                  <option value="application_followup">Application Follow-up (1-2 weeks post-submission)</option>
                  <option value="referral_request">Internal Employee Referral Request</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="outreach-tone-select" className="block text-xs font-semibold text-slate-700 mb-1">Tone</label>
                  <select
                    id="outreach-tone-select"
                    aria-label="Tone"
                    value={outreachTone}
                    onChange={(e) => setOutreachTone(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-white"
                  >
                    <option value="concise">Concise & Direct (Recommended)</option>
                    <option value="professional">Formal / Professional</option>
                    <option value="friendly">Warm & Approachable</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="outreach-recipient-input" className="block text-xs font-semibold text-slate-700 mb-1">Recipient</label>
                  <input
                    id="outreach-recipient-input"
                    type="text"
                    value={outreachRecipient}
                    onChange={(e) => setOutreachRecipient(e.target.value)}
                    placeholder="e.g. Technical Recruiter"
                    className="w-full text-xs border border-slate-200 rounded-xl p-2 bg-white"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerateOutreach}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs shadow-md shadow-indigo-500/20 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Generate Outreach Message
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Outreach Message Draft</h3>
                {outreachResult && (
                  <button
                    type="button"
                    onClick={() => handleCopy(outreachResult.messageText, 'outreach')}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition cursor-pointer"
                  >
                    {copiedKey === 'outreach' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'outreach' ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>

              {!outreachResult ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  Your tailored outreach message will appear here with character counts and platform tips.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800 whitespace-pre-line">
                    {outreachResult.messageText}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{outreachResult.characterCount} characters ({outreachResult.suggestedPlatform})</span>
                    {outreachResult.characterCount <= 300 && (
                      <span className="text-emerald-600 font-semibold">✓ Fits LinkedIn Connection Note</span>
                    )}
                  </div>

                  {outreachResult.tips?.length > 0 && (
                    <div className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-100 text-[11px] text-indigo-900 space-y-1">
                      <p className="font-semibold">Pro Tips:</p>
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
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-600" /> Direct Application Email
              </h3>
              <p className="text-xs text-slate-600">
                Generate an email to submit your resume directly to a hiring manager or talent inbox.
              </p>

              <div>
                <label htmlFor="email-jd-textarea" className="block text-xs font-semibold text-slate-700 mb-1">Job Description or Role Summary</label>
                <textarea
                  id="email-jd-textarea"
                  rows={5}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste details of the role..."
                  className="w-full text-xs border border-slate-200 rounded-xl p-3"
                />
              </div>

              <button
                type="button"
                onClick={handleGenerateEmail}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs shadow-md shadow-indigo-500/20 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Draft Application Email
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Email Draft</h3>
                {emailResult && (
                  <button
                    type="button"
                    onClick={() => handleCopy(emailResult.fullEmailText, 'email')}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition cursor-pointer"
                  >
                    {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'email' ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>

              {!emailResult ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  Your structured email with recommended subject line will appear here.
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-[10px] text-slate-500 font-bold block uppercase">Subject Line</span>
                    <span className="font-semibold text-slate-900">{emailResult.subject}</span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 leading-relaxed text-slate-800 whitespace-pre-line font-sans">
                    {emailResult.fullEmailText}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. APPLICATION QUESTION ASSISTANT */}
        {activeTool === 'QUESTIONS' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-indigo-600" /> Screening Question Helper
              </h3>

              <div>
                <label htmlFor="common-q-select" className="block text-xs font-semibold text-slate-700 mb-1">Common Application Prompts</label>
                <select
                  id="common-q-select"
                  aria-label="Common Application Prompts"
                  value={selectedQuestion}
                  onChange={(e) => {
                    setSelectedQuestion(e.target.value);
                    setCustomQuestion('');
                  }}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white"
                >
                  <option value="Tell me about yourself and your background.">Tell me about yourself</option>
                  <option value="Why should we hire you over other candidates?">Why should we hire you?</option>
                  <option value="Why do you want to join our company?">Why do you want to join this company?</option>
                  <option value="Describe your strongest technical project and your specific contributions.">Describe your strongest project</option>
                  <option value="What are your greatest professional strengths and technical areas for growth?">Greatest strengths and growth areas</option>
                </select>
              </div>

              <div>
                <label htmlFor="custom-q-input" className="block text-xs font-semibold text-slate-700 mb-1">Or Type Custom Question</label>
                <textarea
                  id="custom-q-input"
                  rows={3}
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="Paste any custom question from the application portal..."
                  className="w-full text-xs border border-slate-200 rounded-xl p-3"
                />
              </div>

              <button
                type="button"
                onClick={handleGenerateAnswer}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs shadow-md shadow-indigo-500/20 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Generate Tailored Answer
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Tailored Answer</h3>
                {questionResult && (
                  <button
                    type="button"
                    onClick={() => handleCopy(questionResult.answerText, 'ans')}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition cursor-pointer"
                  >
                    {copiedKey === 'ans' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'ans' ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>

              {!questionResult ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  Your structured response tailored to your actual background will appear here.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] text-indigo-900 flex items-center justify-between">
                    <span>Framework: <strong className="font-bold">{questionResult.frameworkUsed}</strong></span>
                    <span className="text-[10px] text-indigo-700 italic">{questionResult.coachingTip}</span>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-800 whitespace-pre-line font-sans">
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
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 mt-2">No saved application materials yet.</p>
                <p className="text-xs text-slate-500 mt-0.5">Generate cover letters, emails, or answers above and they will be archived here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedDocs.map((doc) => (
                  <div key={doc._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase">
                          {doc.documentType?.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Recently'}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{doc.title}</h4>
                      <p className="text-xs text-slate-600 line-clamp-3 mt-1.5 leading-relaxed font-sans">
                        {doc.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleCopy(doc.content, doc._id)}
                        className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === doc._id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedKey === doc._id ? 'Copied' : 'Copy'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDoc(doc._id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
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
