import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  Sparkles,
  Plus,
  Trash2,
  Save,
  Printer,
  Loader2,
  Check,
  Eye,
  EyeOff,
  Wand2,
  Lightbulb,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import resumeStudioService from '../../services/resumeStudioService.js';
import resumeService from '../../services/resumeService.js';

export const ResumeStudio = () => {
  const [versions, setVersions] = useState([]);
  const [currentVersion, setCurrentVersion] = useState(null);
  const [activeTab, setActiveTab] = useState('summary'); // 'contact' | 'summary' | 'experience' | 'skills' | 'education' | 'projects'
  const [showPreview, setShowPreview] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [resumes, setResumes] = useState([]);

  // AI Modal/Action States
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiTargetField, setAiTargetField] = useState(null); // 'summary' | { type: 'bullet', expIndex, descIndex }

  // New Version Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newVersionName, setNewVersionName] = useState('Tailored Role Resume');
  const [newTargetRole, setNewTargetRole] = useState('Software Engineer');
  const [newSourceResumeId, setNewSourceResumeId] = useState('');

  // Skill Input state
  const [newSkillInput, setNewSkillInput] = useState('');

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      resumeStudioService.getVersions(),
      resumeService.getHistory(),
    ])
      .then(async ([resVersions, resResumes]) => {
        if (!isMounted) return;
        if (resResumes?.success && resResumes.resumes) {
          setResumes(resResumes.resumes);
        }

        if (resVersions?.success) {
          if (resVersions.versions?.length > 0) {
            setVersions(resVersions.versions);
            setCurrentVersion((prev) => prev || resVersions.versions[0]);
          } else {
            // Auto-create initial version if none exist
            const created = await resumeStudioService.createVersion({
              versionName: 'My Primary Resume',
              targetRole: 'Full Stack Software Engineer',
            });
            if (isMounted && created?.success && created.version) {
              setVersions([created.version]);
              setCurrentVersion(created.version);
            }
          }
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = async () => {
    if (!currentVersion?._id) return;

    try {
      setIsSaving(true);
      const res = await resumeStudioService.updateVersion(currentVersion._id, currentVersion);
      if (res.success && res.version) {
        setCurrentVersion(res.version);
        setVersions((prev) =>
          prev.map((v) => (v._id === res.version._id ? res.version : v))
        );
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      }
    } catch {
      alert('Failed to save resume version changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateVersion = async (e) => {
    e.preventDefault();
    try {
      const res = await resumeStudioService.createVersion({
        versionName: newVersionName,
        targetRole: newTargetRole,
        sourceResumeId: newSourceResumeId || undefined,
      });

      if (res.success && res.version) {
        setVersions((prev) => [res.version, ...prev]);
        setCurrentVersion(res.version);
        setShowNewModal(false);
        setNewVersionName('');
      }
    } catch {
      alert('Failed to create new resume version.');
    }
  };

  // AI Summary Improvement
  const handleImproveSummary = async () => {
    try {
      setAiLoading(true);
      setAiTargetField('summary');
      const res = await resumeStudioService.aiImprove({
        actionType: 'summary',
        summary: currentVersion.professionalSummary,
        targetRole: currentVersion.targetRole,
      });
      if (res.success && res.result) {
        setAiSuggestion({
          type: 'summary',
          text: res.result.improvedSummary,
          highlights: res.result.keyHighlights,
          notes: res.result.improvementNotes,
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate summary improvement.');
    } finally {
      setAiLoading(false);
    }
  };

  // AI Bullet Point Improvement
  const handleImproveBullet = async (expIndex, descIndex, bulletText) => {
    try {
      setAiLoading(true);
      setAiTargetField({ type: 'bullet', expIndex, descIndex });
      const res = await resumeStudioService.aiImprove({
        actionType: 'bullet',
        bulletText,
        targetRole: currentVersion.targetRole,
      });
      if (res.success && res.result) {
        setAiSuggestion({
          type: 'bullet',
          expIndex,
          descIndex,
          text: res.result.improvedBullet,
          alternatives: res.result.alternatives,
          breakdown: res.result.formulaBreakdown,
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to rephrase bullet point.');
    } finally {
      setAiLoading(false);
    }
  };

  // AI Skills Suggestions
  const handleSuggestSkills = async () => {
    try {
      setAiLoading(true);
      setAiTargetField('skills');
      const res = await resumeStudioService.aiImprove({
        actionType: 'skills',
        existingSkills: currentVersion.skills || [],
        targetRole: currentVersion.targetRole,
      });
      if (res.success && res.result) {
        setAiSuggestion({
          type: 'skills',
          skills: res.result.recommendedSkills,
          keywords: res.result.industryKeywords,
          rationale: res.result.rationale,
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate skill suggestions.');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiSuggestion = () => {
    if (!aiSuggestion) return;

    if (aiSuggestion.type === 'summary') {
      setCurrentVersion((prev) => ({
        ...prev,
        professionalSummary: aiSuggestion.text,
      }));
    } else if (aiSuggestion.type === 'bullet') {
      const exp = [...(currentVersion.experience || [])];
      if (exp[aiSuggestion.expIndex]?.description) {
        exp[aiSuggestion.expIndex].description[aiSuggestion.descIndex] = aiSuggestion.text;
        setCurrentVersion((prev) => ({ ...prev, experience: exp }));
      }
    } else if (aiSuggestion.type === 'skills') {
      const existing = new Set(currentVersion.skills || []);
      aiSuggestion.skills.forEach((s) => existing.add(s));
      setCurrentVersion((prev) => ({ ...prev, skills: Array.from(existing) }));
    }

    setAiSuggestion(null);
    setAiTargetField(null);
  };

  const handlePrint = () => {
    window.print();
  };

  // Skill Handlers
  const addSkill = (skill) => {
    const s = skill.trim();
    if (!s) return;
    if (!currentVersion.skills?.includes(s)) {
      setCurrentVersion((prev) => ({
        ...prev,
        skills: [...(prev.skills || []), s],
      }));
    }
    setNewSkillInput('');
  };

  const removeSkill = (skillToRemove) => {
    setCurrentVersion((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  if (!currentVersion) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" />
          <p className="text-xs text-slate-500">Loading Resume Studio...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-12">
        {/* Top Control Bar */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Resume Studio
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  Tailored Editor
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <select
                  value={currentVersion._id}
                  onChange={(e) => {
                    const found = versions.find((v) => v._id === e.target.value);
                    if (found) setCurrentVersion(found);
                  }}
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300 bg-transparent border-none p-0 focus:ring-0 cursor-pointer"
                >
                  {versions.map((v) => (
                    <option key={v._id} value={v._id} className="dark:bg-slate-800">
                      {v.versionName} ({v.targetRole || 'General'})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 cursor-pointer ml-1"
                >
                  + New Version
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="glass-panel inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer transition-colors"
            >
              {showPreview ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                  <span>Hide Preview</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  <span>Show Preview</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="glass-panel inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer transition-colors"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-slate-400" />
              <span>PDF</span>
            </button>

            <Link
              to="/applications"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 cursor-pointer transition-colors"
              title="Add this tailored resume to an application"
            >
              <span>Pipeline</span>
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-xs disabled:opacity-50 transition-all"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : saveSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Studio Workspace Layout */}
        <div className={`grid grid-cols-1 ${showPreview ? 'lg:grid-cols-2' : ''} gap-6 items-start`}>
          {/* Left Column: Form Editor */}
          <div className="glass-panel rounded-2xl overflow-hidden shadow-xs">
            {/* Section Navigation Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto p-2 bg-slate-50/50 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-white/10 text-xs">
              {[
                { id: 'contact', label: 'Contact' },
                { id: 'summary', label: 'Summary' },
                { id: 'experience', label: 'Experience' },
                { id: 'skills', label: 'Skills' },
                { id: 'education', label: 'Education' },
                { id: 'projects', label: 'Projects' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6 space-y-5">
              {/* Target Role & Version Name meta */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Version Name
                  </label>
                  <input
                    type="text"
                    value={currentVersion.versionName}
                    onChange={(e) =>
                      setCurrentVersion({ ...currentVersion, versionName: e.target.value })
                    }
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Target Role
                  </label>
                  <input
                    type="text"
                    value={currentVersion.targetRole}
                    onChange={(e) =>
                      setCurrentVersion({ ...currentVersion, targetRole: e.target.value })
                    }
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* SECTION: CONTACT */}
              {activeTab === 'contact' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">Personal & Contact Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={currentVersion.contactInformation?.fullName || ''}
                        onChange={(e) =>
                          setCurrentVersion({
                            ...currentVersion,
                            contactInformation: {
                              ...currentVersion.contactInformation,
                              fullName: e.target.value,
                            },
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={currentVersion.contactInformation?.email || ''}
                        onChange={(e) =>
                          setCurrentVersion({
                            ...currentVersion,
                            contactInformation: {
                              ...currentVersion.contactInformation,
                              email: e.target.value,
                            },
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={currentVersion.contactInformation?.phone || ''}
                        onChange={(e) =>
                          setCurrentVersion({
                            ...currentVersion,
                            contactInformation: {
                              ...currentVersion.contactInformation,
                              phone: e.target.value,
                            },
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Location (City, State/Country)
                      </label>
                      <input
                        type="text"
                        value={currentVersion.contactInformation?.location || ''}
                        onChange={(e) =>
                          setCurrentVersion({
                            ...currentVersion,
                            contactInformation: {
                              ...currentVersion.contactInformation,
                              location: e.target.value,
                            },
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        LinkedIn URL
                      </label>
                      <input
                        type="text"
                        value={currentVersion.contactInformation?.linkedin || ''}
                        onChange={(e) =>
                          setCurrentVersion({
                            ...currentVersion,
                            contactInformation: {
                              ...currentVersion.contactInformation,
                              linkedin: e.target.value,
                            },
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        GitHub / Portfolio
                      </label>
                      <input
                        type="text"
                        value={currentVersion.contactInformation?.github || ''}
                        onChange={(e) =>
                          setCurrentVersion({
                            ...currentVersion,
                            contactInformation: {
                              ...currentVersion.contactInformation,
                              github: e.target.value,
                            },
                          })
                        }
                        className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION: PROFESSIONAL SUMMARY */}
              {activeTab === 'summary' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Professional Summary</h3>
                      <p className="text-xs text-slate-500">
                        Elevate your executive positioning for "{currentVersion.targetRole}".
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleImproveSummary}
                      disabled={aiLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                      {aiLoading && aiTargetField === 'summary' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Wand2 className="w-3.5 h-3.5 text-indigo-600" />
                      )}
                      <span>Elevate with AI</span>
                    </button>
                  </div>

                  <textarea
                    rows={6}
                    value={currentVersion.professionalSummary || ''}
                    onChange={(e) =>
                      setCurrentVersion({
                        ...currentVersion,
                        professionalSummary: e.target.value,
                      })
                    }
                    className="w-full text-xs p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed font-normal"
                    placeholder="Write a concise 3-4 sentence value proposition..."
                  />
                </div>
              )}

              {/* SECTION: WORK EXPERIENCE */}
              {activeTab === 'experience' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Work Experience</h3>
                      <p className="text-xs text-slate-500">
                        Highlight quantifiable achievements using the Google XYZ formula.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentVersion({
                          ...currentVersion,
                          experience: [
                            ...(currentVersion.experience || []),
                            {
                              company: '',
                              role: '',
                              location: '',
                              startDate: '',
                              endDate: '',
                              current: false,
                              description: [''],
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Role</span>
                    </button>
                  </div>

                  <div className="space-y-6">
                    {currentVersion.experience?.map((exp, expIdx) => (
                      <div
                        key={expIdx}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-indigo-900">
                            Role #{expIdx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = currentVersion.experience.filter(
                                (_, idx) => idx !== expIdx
                              );
                              setCurrentVersion({ ...currentVersion, experience: updated });
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                            title="Remove role"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Company Name"
                            value={exp.company}
                            onChange={(e) => {
                              const updated = [...currentVersion.experience];
                              updated[expIdx].company = e.target.value;
                              setCurrentVersion({ ...currentVersion, experience: updated });
                            }}
                            className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Role / Title"
                            value={exp.role}
                            onChange={(e) => {
                              const updated = [...currentVersion.experience];
                              updated[expIdx].role = e.target.value;
                              setCurrentVersion({ ...currentVersion, experience: updated });
                            }}
                            className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Start Date (e.g. 2022)"
                            value={exp.startDate}
                            onChange={(e) => {
                              const updated = [...currentVersion.experience];
                              updated[expIdx].startDate = e.target.value;
                              setCurrentVersion({ ...currentVersion, experience: updated });
                            }}
                            className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                          />
                          <input
                            type="text"
                            placeholder="End Date (e.g. Present)"
                            value={exp.endDate}
                            onChange={(e) => {
                              const updated = [...currentVersion.experience];
                              updated[expIdx].endDate = e.target.value;
                              setCurrentVersion({ ...currentVersion, experience: updated });
                            }}
                            className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>

                        {/* Bullet points */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                              Accomplishment Bullets
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...currentVersion.experience];
                                updated[expIdx].description = [
                                  ...(updated[expIdx].description || []),
                                  '',
                                ];
                                setCurrentVersion({ ...currentVersion, experience: updated });
                              }}
                              className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                            >
                              + Add Bullet
                            </button>
                          </div>

                          {exp.description?.map((bullet, descIdx) => (
                            <div key={descIdx} className="space-y-1">
                              <div className="flex items-start gap-2">
                                <textarea
                                  rows={2}
                                  value={bullet}
                                  onChange={(e) => {
                                    const updated = [...currentVersion.experience];
                                    updated[expIdx].description[descIdx] = e.target.value;
                                    setCurrentVersion({ ...currentVersion, experience: updated });
                                  }}
                                  placeholder="Accomplished [X] as measured by [Y] by doing [Z]..."
                                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-white font-normal"
                                />
                                <div className="flex flex-col gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleImproveBullet(expIdx, descIdx, bullet)}
                                    disabled={aiLoading}
                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 border border-indigo-200 rounded-lg cursor-pointer"
                                    title="Rewrite with AI (Google XYZ Formula)"
                                  >
                                    <Wand2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = [...currentVersion.experience];
                                      updated[expIdx].description = updated[
                                        expIdx
                                      ].description.filter((_, i) => i !== descIdx);
                                      setCurrentVersion({
                                        ...currentVersion,
                                        experience: updated,
                                      });
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                                    title="Delete bullet"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION: SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Skills & Competencies</h3>
                      <p className="text-xs text-slate-500">
                        Manage technical tools, frameworks, and methodologies.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSuggestSkills}
                      disabled={aiLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 cursor-pointer disabled:opacity-50"
                    >
                      {aiLoading && aiTargetField === 'skills' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Lightbulb className="w-3.5 h-3.5 text-indigo-600" />
                      )}
                      <span>Suggest In-Demand Skills</span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a new skill (e.g. Docker, TypeScript)..."
                      value={newSkillInput}
                      onChange={(e) => setNewSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill(newSkillInput);
                        }
                      }}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => addSkill(newSkillInput)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {currentVersion.skills?.map((skill, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-50 border border-indigo-200 text-indigo-700"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="hover:text-rose-600 cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION: EDUCATION */}
              {activeTab === 'education' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Education</h3>
                      <p className="text-xs text-slate-500">
                        Add degrees, certifications, and academic background.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentVersion({
                          ...currentVersion,
                          education: [
                            ...(currentVersion.education || []),
                            {
                              institution: '',
                              degree: '',
                              fieldOfStudy: '',
                              startDate: '',
                              endDate: '',
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Education</span>
                    </button>
                  </div>

                  {currentVersion.education?.map((edu, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-700">School #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = currentVersion.education.filter((_, i) => i !== idx);
                            setCurrentVersion({ ...currentVersion, education: updated });
                          }}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="University / Institution"
                          value={edu.institution}
                          onChange={(e) => {
                            const updated = [...currentVersion.education];
                            updated[idx].institution = e.target.value;
                            setCurrentVersion({ ...currentVersion, education: updated });
                          }}
                          className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Degree (e.g. BS, MS)"
                          value={edu.degree}
                          onChange={(e) => {
                            const updated = [...currentVersion.education];
                            updated[idx].degree = e.target.value;
                            setCurrentVersion({ ...currentVersion, education: updated });
                          }}
                          className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Field of Study"
                          value={edu.fieldOfStudy}
                          onChange={(e) => {
                            const updated = [...currentVersion.education];
                            updated[idx].fieldOfStudy = e.target.value;
                            setCurrentVersion({ ...currentVersion, education: updated });
                          }}
                          className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Graduation Year"
                          value={edu.endDate}
                          onChange={(e) => {
                            const updated = [...currentVersion.education];
                            updated[idx].endDate = e.target.value;
                            setCurrentVersion({ ...currentVersion, education: updated });
                          }}
                          className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SECTION: PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Featured Projects</h3>
                      <p className="text-xs text-slate-500">
                        Demonstrate real-world technical execution and impact.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentVersion({
                          ...currentVersion,
                          projects: [
                            ...(currentVersion.projects || []),
                            {
                              title: '',
                              technologies: [],
                              link: '',
                              description: [''],
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {currentVersion.projects?.map((proj, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-700">Project #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = currentVersion.projects.filter((_, i) => i !== idx);
                            setCurrentVersion({ ...currentVersion, projects: updated });
                          }}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Project Title"
                          value={proj.title}
                          onChange={(e) => {
                            const updated = [...currentVersion.projects];
                            updated[idx].title = e.target.value;
                            setCurrentVersion({ ...currentVersion, projects: updated });
                          }}
                          className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Project URL (e.g. GitHub link)"
                          value={proj.link}
                          onChange={(e) => {
                            const updated = [...currentVersion.projects];
                            updated[idx].link = e.target.value;
                            setCurrentVersion({ ...currentVersion, projects: updated });
                          }}
                          className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Project description and key technical features..."
                        value={proj.description?.[0] || ''}
                        onChange={(e) => {
                          const updated = [...currentVersion.projects];
                          updated[idx].description = [e.target.value];
                          setCurrentVersion({ ...currentVersion, projects: updated });
                        }}
                        className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white font-normal"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Real-Time ATS Document Preview Pane */}
          {showPreview && (
            <div className="glass-panel-elevated rounded-2xl p-8 font-sans space-y-6 print:p-0 print:border-none print:shadow-none min-h-[700px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10">
              {/* ATS Header */}
              <div className="text-center border-b border-slate-200 dark:border-white/10 pb-4 space-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">
                  {currentVersion.contactInformation?.fullName || 'Candidate Name'}
                </h1>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {currentVersion.targetRole}
                </p>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 pt-1">
                  {currentVersion.contactInformation?.email && (
                    <span>{currentVersion.contactInformation.email}</span>
                  )}
                  {currentVersion.contactInformation?.phone && (
                    <span>• {currentVersion.contactInformation.phone}</span>
                  )}
                  {currentVersion.contactInformation?.location && (
                    <span>• {currentVersion.contactInformation.location}</span>
                  )}
                  {currentVersion.contactInformation?.linkedin && (
                    <span>• {currentVersion.contactInformation.linkedin}</span>
                  )}
                  {currentVersion.contactInformation?.github && (
                    <span>• {currentVersion.contactInformation.github}</span>
                  )}
                </div>
              </div>

              {/* Summary */}
              {currentVersion.professionalSummary && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                    Professional Summary
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed text-justify">
                    {currentVersion.professionalSummary}
                  </p>
                </div>
              )}

              {/* Experience */}
              {currentVersion.experience?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                    Experience
                  </h3>
                  {currentVersion.experience.map((exp, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-bold text-slate-900">
                          {exp.role || 'Role'} {exp.company ? `| ${exp.company}` : ''}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {exp.startDate} - {exp.endDate || 'Present'}
                        </span>
                      </div>
                      <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                        {exp.description?.map((bullet, bIdx) => (
                          <li key={bIdx} className="leading-relaxed">
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {/* Skills */}
              {currentVersion.skills?.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                    Technical Skills & Tools
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {currentVersion.skills.join(' • ')}
                  </p>
                </div>
              )}

              {/* Education */}
              {currentVersion.education?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                    Education
                  </h3>
                  {currentVersion.education.map((edu, idx) => (
                    <div key={idx} className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-800">
                        <strong>{edu.degree}</strong> {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''} — {edu.institution}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {edu.endDate}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Projects */}
              {currentVersion.projects?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-0.5">
                    Projects
                  </h3>
                  {currentVersion.projects.map((proj, idx) => (
                    <div key={idx} className="space-y-0.5 text-xs">
                      <div className="flex items-baseline justify-between">
                        <span className="font-bold text-slate-900">{proj.title}</span>
                        {proj.link && (
                          <span className="text-[11px] text-indigo-600 font-mono">
                            {proj.link}
                          </span>
                        )}
                      </div>
                      {proj.description?.map((d, dIdx) => (
                        <p key={dIdx} className="text-slate-700 text-xs">
                          {d}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* AI Suggestion Review Modal */}
      {aiSuggestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="glass-panel-elevated rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Gemini AI Career Architect Suggestion</span>
            </div>

            {aiSuggestion.type === 'summary' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Tailored specifically for "{currentVersion.targetRole}":
                </p>
                <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200 text-xs text-slate-800 leading-relaxed font-medium">
                  "{aiSuggestion.text}"
                </div>
                {aiSuggestion.notes && (
                  <p className="text-[11px] text-slate-500 italic">
                    Why: {aiSuggestion.notes}
                  </p>
                )}
              </div>
            )}

            {aiSuggestion.type === 'bullet' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Google XYZ Framework Rewrite (Accomplished [X] measured by [Y] doing [Z]):
                </p>
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 leading-relaxed font-medium">
                  "{aiSuggestion.text}"
                </div>
                {aiSuggestion.alternatives?.length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Alternative Option:
                    </span>
                    <p className="text-xs text-slate-600 italic">
                      "{aiSuggestion.alternatives[0]}"
                    </p>
                  </div>
                )}
              </div>
            )}

            {aiSuggestion.type === 'skills' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Recommended In-Demand Skills for "{currentVersion.targetRole}":
                </p>
                <div className="flex flex-wrap gap-2">
                  {aiSuggestion.skills?.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200"
                    >
                      + {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAiSuggestion(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={applyAiSuggestion}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
              >
                Apply Suggestion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Version Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="glass-panel-elevated rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
            <h3 className="text-base font-bold text-slate-900">Create New Resume Version</h3>
            <form onSubmit={handleCreateVersion} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Version Label</label>
                <input
                  type="text"
                  value={newVersionName}
                  onChange={(e) => setNewVersionName(e.target.value)}
                  placeholder="e.g. Backend Lead or Fintech Profile"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Role</label>
                <input
                  type="text"
                  value={newTargetRole}
                  onChange={(e) => setNewTargetRole(e.target.value)}
                  placeholder="e.g. Senior Backend Engineer"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Import From Uploaded Resume (Optional)
                </label>
                <select
                  value={newSourceResumeId}
                  onChange={(e) => setNewSourceResumeId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                >
                  <option value="">Start from clean template</option>
                  {resumes.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.originalName || r.fileName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
                >
                  Create Version
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ResumeStudio;
