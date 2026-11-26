import { useState, useEffect } from 'react';
import {
  Building2,
  Sparkles,
  Globe,
  ExternalLink,
  Loader2,
  CheckCircle2,
  HelpCircle,
  History,
  Trash2,
  CheckSquare,
  Square,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { companyIntelligenceService } from '../../services/companyIntelligenceService.js';

export const CompanyIntelligence = () => {
  const [viewState, setViewState] = useState('SETUP'); // 'SETUP' | 'REPORT'
  const [companyName, setCompanyName] = useState('Stripe');
  const [targetRole, setTargetRole] = useState('Full Stack Engineer');
  const [officialWebsite, setOfficialWebsite] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [savedReports, setSavedReports] = useState([]);
  const [activeReport, setActiveReport] = useState(null);
  const [checklistState, setChecklistState] = useState({});

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    let isMounted = true;
    companyIntelligenceService
      .getResearchList()
      .then((res) => {
        if (!isMounted) return;
        setSavedReports(res.reports || []);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleGenerateResearch = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setErrorMessage('Please provide a company name.');
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await companyIntelligenceService.generateResearch({
        companyName: companyName.trim(),
        targetRole: targetRole.trim(),
        officialWebsite: officialWebsite.trim(),
        jobDescription: jobDescription.trim(),
      });

      if (res.success && res.companyResearch) {
        setActiveReport(res.companyResearch);
        setSavedReports((prev) => [res.companyResearch, ...prev]);
        setViewState('REPORT');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || err.message || 'Failed to research company.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSaved = async (id) => {
    setIsLoading(true);
    try {
      const res = await companyIntelligenceService.getResearchById(id);
      if (res.success && res.companyResearch) {
        setActiveReport(res.companyResearch);
        setViewState('REPORT');
      }
    } catch (err) {
      console.error('Error fetching report:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSaved = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this company research report?')) return;
    try {
      await companyIntelligenceService.deleteResearch(id);
      setSavedReports((prev) => prev.filter((r) => r._id !== id));
      if (activeReport && activeReport._id === id) {
        setActiveReport(null);
        setViewState('SETUP');
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const toggleChecklistItem = (id) => {
    setChecklistState((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 font-semibold text-xs border border-indigo-100 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Module 4E
              </span>
              <span className="text-xs text-slate-500 font-medium">Company Intelligence</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">Company & Interview Intelligence</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Deep-dive into enterprise tech stacks, engineering culture, and reverse interview questions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {viewState === 'REPORT' && (
              <button
                type="button"
                onClick={() => setViewState('SETUP')}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-sm cursor-pointer"
              >
                ← Research Another Company
              </button>
            )}
          </div>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {errorMessage}
          </div>
        )}

        {/* View State: SETUP */}
        {viewState === 'SETUP' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <h2 className="text-base font-semibold text-slate-900">Research Target Employer</h2>

              <form onSubmit={handleGenerateResearch} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="company-name-input" className="block text-xs font-semibold text-slate-700 mb-1">Company Name *</label>
                    <input
                      id="company-name-input"
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Stripe, Datadog, Vercel"
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="target-role-company" className="block text-xs font-semibold text-slate-700 mb-1">Target Role</label>
                    <input
                      id="target-role-company"
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Full Stack Engineer"
                      className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="company-website-input" className="block text-xs font-semibold text-slate-700 mb-1">Official Website (Optional)</label>
                  <input
                    id="company-website-input"
                    type="url"
                    value={officialWebsite}
                    onChange={(e) => setOfficialWebsite(e.target.value)}
                    placeholder="https://stripe.com"
                    className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label htmlFor="company-jd-textarea" className="block text-xs font-semibold text-slate-700 mb-1">
                    Job Description (Optional for role-specific interview prep)
                  </label>
                  <textarea
                    id="company-jd-textarea"
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste job description to tailor interview questions..."
                    className="w-full text-sm border border-slate-200 rounded-xl p-3 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-medium text-sm transition shadow-md shadow-indigo-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing Corporate Intelligence & Interview Questions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Company Intelligence Report
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Saved Reports Sidebar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <History className="w-4 h-4 text-indigo-600" /> Saved Profiles
                </h3>
                <span className="text-xs bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-full">
                  {savedReports.length}
                </span>
              </div>

              {savedReports.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No company dossiers saved yet. Research an employer above.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {savedReports.map((rep) => (
                    <div
                      key={rep._id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectSaved(rep._id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          handleSelectSaved(rep._id);
                        }
                      }}
                      className="p-3 rounded-xl border border-slate-100 hover:border-indigo-200 bg-slate-50/60 hover:bg-indigo-50/30 transition text-left cursor-pointer group flex items-center justify-between"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-bold text-slate-900 truncate">{rep.companyName}</p>
                        <p className="text-[11px] text-slate-500">{rep.targetRole || 'Software Engineering'}</p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {rep.createdAt ? new Date(rep.createdAt).toLocaleDateString() : 'Recently'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteSaved(e, rep._id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 rounded transition"
                        title="Delete"
                        aria-label="Delete saved report"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* View State: REPORT */}
        {viewState === 'REPORT' && activeReport && (
          <div className="space-y-6">
            {/* Company Hero Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">Corporate Profile</span>
                  <h2 className="text-2xl font-black text-slate-900 mt-0.5">{activeReport.companyName}</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Target Role: <strong className="text-slate-800">{activeReport.targetRole}</strong> • Industry: {activeReport.research?.industry || 'Technology'}
                  </p>
                </div>

                {activeReport.officialWebsite && (
                  <a
                    href={activeReport.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition"
                  >
                    <Globe className="w-3.5 h-3.5 text-indigo-600" /> Official Website <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                )}
              </div>

              {/* Overview */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-700 uppercase">Executive Overview</h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {activeReport.research?.overview}
                </p>
              </div>

              {/* Technologies & Culture Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Tech Stack */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Known Tech Stack & Tools</h4>
                  {(!activeReport.research?.technologiesUsed || activeReport.research.technologiesUsed.length === 0) ? (
                    <p className="text-xs text-slate-500">Tech stack information not explicitly published.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {activeReport.research.technologiesUsed.map((t, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-indigo-700">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Culture & Principles */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Culture & Values</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {activeReport.research?.companyCulture || 'Fast-paced collaborative engineering environment focused on technical excellence and customer impact.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Interview Prep Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Technical & Role Specific Questions */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600" />
                  Targeted Technical & System Design Questions
                </h3>
                <div className="space-y-2.5">
                  {(activeReport.interviewQuestions?.technical || []).map((q, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                      <p className="text-xs font-semibold text-slate-900">
                        {idx + 1}. {q.question || q}
                      </p>
                      {q.context && (
                        <p className="text-[11px] text-slate-500 italic">Context: {q.context}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Behavioral & Culture Questions */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Behavioral & Culture-Fit Questions
                </h3>
                <div className="space-y-2.5">
                  {(activeReport.interviewQuestions?.behavioral || []).map((q, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                      <p className="text-xs font-semibold text-slate-900">
                        {idx + 1}. {q.question || q}
                      </p>
                      {q.culturePrinciple && (
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                          {q.culturePrinciple}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Reverse Questions for Candidate to Ask */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-violet-600" />
                Strategic Questions to Ask Your Interviewers
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(activeReport.interviewQuestions?.reverseQuestionsToAskInterviewer || []).map((rq, idx) => (
                  <div key={idx} className="p-3.5 bg-gradient-to-br from-slate-50 to-indigo-50/20 border border-slate-200 rounded-xl space-y-1">
                    <p className="text-xs font-semibold text-slate-900">“{rq.question || rq}”</p>
                    {rq.strategicPurpose && (
                      <p className="text-[10px] text-indigo-700 font-medium">Why to ask: {rq.strategicPurpose}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Preparation Checklist */}
            {activeReport.preparationChecklist?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                  Pre-Interview Action Checklist
                </h3>
                <div className="space-y-2">
                  {activeReport.preparationChecklist.map((item, idx) => {
                    const isChecked = !!checklistState[item.id || idx];
                    return (
                      <div
                        key={idx}
                        role="button"
                        tabIndex={0}
                        onClick={() => toggleChecklistItem(item.id || idx)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            toggleChecklistItem(item.id || idx);
                          }
                        }}
                        className={`p-3 rounded-xl border transition flex items-center gap-3 cursor-pointer ${
                          isChecked
                            ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                            : 'bg-slate-50/60 border-slate-200 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        {isChecked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className={`text-xs ${isChecked ? 'line-through opacity-75' : 'font-medium'}`}>
                          {item.item || item}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CompanyIntelligence;
