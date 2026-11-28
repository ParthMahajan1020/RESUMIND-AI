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
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                <Building2 className="w-3 h-3" /> Dossier
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Enterprise Intel</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">Company Intelligence</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Enterprise tech stack breakdowns and reverse interview questions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {viewState === 'REPORT' && (
              <button
                type="button"
                onClick={() => setViewState('SETUP')}
                className="glass-panel px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition cursor-pointer"
              >
                ← New Research
              </button>
            )}
          </div>
        </div>

        {errorMessage && (
          <div className="glass-panel p-3.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
            {errorMessage}
          </div>
        )}

        {/* View State: SETUP */}
        {viewState === 'SETUP' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-2 glass-panel rounded-2xl p-5 shadow-xs space-y-4">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Target Organization</h2>

              <form onSubmit={handleGenerateResearch} className="space-y-3.5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="company-name-input" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Company Name *</label>
                    <input
                      id="company-name-input"
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Stripe, Datadog"
                      className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="target-role-company" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Target Role</label>
                    <input
                      id="target-role-company"
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Full Stack Engineer"
                      className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="company-website-input" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Website URL</label>
                  <input
                    id="company-website-input"
                    type="url"
                    value={officialWebsite}
                    onChange={(e) => setOfficialWebsite(e.target.value)}
                    placeholder="https://..."
                    className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label htmlFor="company-jd-textarea" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Role Description (Optional)
                  </label>
                  <textarea
                    id="company-jd-textarea"
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste job details to tailor specific interview questions..."
                    className="w-full text-xs border border-slate-200/80 dark:border-white/10 rounded-xl p-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-medium text-xs transition shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Analyzing Corporate Dossier...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Intelligence Report
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Saved Reports Sidebar */}
            <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-indigo-500" /> Saved Profiles
                </h3>
                <span className="text-[10px] bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 font-semibold px-2 py-0.5 rounded-full">
                  {savedReports.length}
                </span>
              </div>

              {savedReports.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  No saved dossiers.
                </div>
              ) : (
                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-0.5">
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
                      className="p-3 rounded-xl border border-slate-200/50 dark:border-white/5 hover:border-indigo-500/30 bg-slate-50/50 dark:bg-white/5 transition text-left cursor-pointer group flex items-center justify-between"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{rep.companyName}</p>
                        <p className="text-[11px] text-slate-400">{rep.targetRole || 'Software Engineering'}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                          {rep.createdAt ? new Date(rep.createdAt).toLocaleDateString() : 'Recently'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteSaved(e, rep._id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 rounded transition"
                        title="Delete"
                        aria-label="Delete saved report"
                      >
                        <Trash2 className="w-3 h-3" />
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
            <div className="glass-panel rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider">Corporate Dossier</span>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{activeReport.companyName}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Role: <strong className="text-slate-800 dark:text-slate-200">{activeReport.targetRole}</strong> • Industry: {activeReport.research?.industry || 'Technology'}
                  </p>
                </div>

                {activeReport.officialWebsite && (
                  <a
                    href={activeReport.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition"
                  >
                    <Globe className="w-3.5 h-3.5 text-indigo-500" /> Website <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                )}
              </div>

              {/* Overview */}
              <div className="space-y-1">
                <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Overview</h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-white/5">
                  {activeReport.research?.overview}
                </p>
              </div>

              {/* Technologies & Culture Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-white/5 space-y-2">
                  <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tech Stack</h4>
                  {(!activeReport.research?.technologiesUsed || activeReport.research.technologiesUsed.length === 0) ? (
                    <p className="text-xs text-slate-400">Not published.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {activeReport.research.technologiesUsed.map((t, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-white/5 space-y-2">
                  <h4 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Culture</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeReport.research?.companyCulture || 'Collaborative engineering environment focused on technical excellence and customer impact.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Interview Prep Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Technical Questions */}
              <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                  Technical Prompts
                </h3>
                <div className="space-y-2">
                  {(activeReport.interviewQuestions?.technical || []).map((q, idx) => (
                    <div key={idx} className="p-3 bg-slate-50/60 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-white/5 space-y-1">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {idx + 1}. {q.question || q}
                      </p>
                      {q.context && (
                        <p className="text-[10px] text-slate-400 italic">Context: {q.context}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Behavioral Questions */}
              <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Behavioral Prompts
                </h3>
                <div className="space-y-2">
                  {(activeReport.interviewQuestions?.behavioral || []).map((q, idx) => (
                    <div key={idx} className="p-3 bg-slate-50/60 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-white/5 space-y-1">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {idx + 1}. {q.question || q}
                      </p>
                      {q.culturePrinciple && (
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          {q.culturePrinciple}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Reverse Questions */}
            <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                Strategic Reverse Questions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(activeReport.interviewQuestions?.reverseQuestionsToAskInterviewer || []).map((rq, idx) => (
                  <div key={idx} className="p-3 bg-indigo-500/5 border border-indigo-500/20 rounded-xl space-y-1">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">“{rq.question || rq}”</p>
                    {rq.strategicPurpose && (
                      <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">Why ask: {rq.strategicPurpose}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Preparation Checklist */}
            {activeReport.preparationChecklist?.length > 0 && (
              <div className="glass-panel rounded-2xl p-5 shadow-xs space-y-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
                  Pre-Interview Checklist
                </h3>
                <div className="space-y-1.5">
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
                        className={`p-2.5 rounded-xl border transition flex items-center gap-2.5 cursor-pointer ${
                          isChecked
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-100 dark:border-white/5 text-slate-800 dark:text-slate-200 hover:bg-slate-100/60 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        {isChecked ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        <span className={`text-xs ${isChecked ? 'line-through opacity-70' : 'font-medium'}`}>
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
