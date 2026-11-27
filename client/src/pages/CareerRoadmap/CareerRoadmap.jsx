import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Circle,
  BookOpen,
  Code2,
  FolderGit2,
  Award,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Loader2,
  Plus,
  ExternalLink,
  Save,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import careerRoadmapService from '../../services/careerRoadmapService.js';

export const CareerRoadmap = () => {
  const [roadmaps, setRoadmaps] = useState([]);
  const [currentRoadmap, setCurrentRoadmap] = useState(null);
  const [expandedPhases, setExpandedPhases] = useState({ 0: true });
  const [phaseNotes, setPhaseNotes] = useState({});

  // Setup Generator Form State
  const [showGenerator, setShowGenerator] = useState(false);
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [customRole, setCustomRole] = useState('');
  const [currentLevel, setCurrentLevel] = useState('Mid-Level');
  const [weeklyStudyHours, setWeeklyStudyHours] = useState(10);
  const [estimatedDuration, setEstimatedDuration] = useState('16 weeks');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    let isMounted = true;
    careerRoadmapService
      .getUserRoadmaps()
      .then((res) => {
        if (!isMounted) return;
        if (res?.success && res.roadmaps?.length > 0) {
          setRoadmaps(res.roadmaps);
          setCurrentRoadmap(res.roadmaps[0]);
          // Initialize notes
          const initialNotes = {};
          res.roadmaps[0].phases?.forEach((p, idx) => {
            initialNotes[idx] = p.notes || '';
          });
          setPhaseNotes(initialNotes);
        } else {
          setShowGenerator(true);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const finalRole = (customRole.trim() || targetRole).trim();
    if (!finalRole) {
      setErrorMessage('Please select or specify a target role.');
      return;
    }

    try {
      setIsGenerating(true);
      setErrorMessage(null);
      const res = await careerRoadmapService.generateRoadmap({
        targetRole: finalRole,
        currentLevel,
        weeklyStudyHours,
        estimatedDuration,
      });

      if (res.success && res.roadmap) {
        setRoadmaps((prev) => [res.roadmap, ...prev]);
        setCurrentRoadmap(res.roadmap);
        setShowGenerator(false);
        setExpandedPhases({ 0: true });

        const initialNotes = {};
        res.roadmap.phases?.forEach((p, idx) => {
          initialNotes[idx] = p.notes || '';
        });
        setPhaseNotes(initialNotes);
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to generate roadmap. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleItem = async (phaseIndex, itemType, itemIndex, currentVal) => {
    if (!currentRoadmap?._id || isUpdatingProgress) return;

    const newVal = !currentVal;

    // Optimistic UI update
    const updatedPhases = [...currentRoadmap.phases];
    if (itemType === 'topic') {
      updatedPhases[phaseIndex].topics[itemIndex].completed = newVal;
    } else if (itemType === 'project') {
      updatedPhases[phaseIndex].practicalProjects[itemIndex].completed = newVal;
    } else if (itemType === 'milestone') {
      updatedPhases[phaseIndex].milestones[itemIndex].completed = newVal;
    }

    setCurrentRoadmap((prev) => ({
      ...prev,
      phases: updatedPhases,
    }));

    try {
      setIsUpdatingProgress(true);
      const res = await careerRoadmapService.updateProgress(currentRoadmap._id, {
        phaseIndex,
        itemType,
        itemIndex,
        completed: newVal,
      });

      if (res.success && res.roadmap) {
        setCurrentRoadmap(res.roadmap);
        setRoadmaps((prev) =>
          prev.map((r) => (r._id === res.roadmap._id ? res.roadmap : r))
        );
      }
    } catch {
      // Revert if failed
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  const handleSaveNotes = async (phaseIndex) => {
    if (!currentRoadmap?._id) return;
    try {
      await careerRoadmapService.updateNotes(currentRoadmap._id, {
        phaseIndex,
        notes: phaseNotes[phaseIndex] || '',
      });
      alert('Phase notes saved!');
    } catch {
      alert('Failed to save notes.');
    }
  };

  const handleRegenerate = async () => {
    if (!currentRoadmap?._id) return;
    if (!window.confirm('Regenerate this learning path with fresh AI recommendations while preserving your existing notes?')) {
      return;
    }

    try {
      setIsGenerating(true);
      const res = await careerRoadmapService.regenerateRoadmap(currentRoadmap._id);
      if (res.success && res.roadmap) {
        setCurrentRoadmap(res.roadmap);
        setRoadmaps((prev) =>
          prev.map((r) => (r._id === res.roadmap._id ? res.roadmap : r))
        );
      }
    } catch {
      alert('Failed to regenerate roadmap.');
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePhaseAccordion = (idx) => {
    setExpandedPhases((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b border-slate-200/80 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold w-fit mb-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Phase 3C: Personalized Career Roadmap</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Career Roadmap & Progression Track
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Step-by-step milestone curriculum calibrated to bridge your actual skill gaps and position you for target promotions or roles.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/career-progress"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs"
            >
              <span>Career Progress</span>
            </Link>

            {roadmaps.length > 0 && !showGenerator && (
              <>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs disabled:opacity-50"
                  title="Regenerate roadmap with latest data"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Regenerate</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGenerator(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Roadmap</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Generator Form View */}
        {showGenerator ? (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Design Your Personalized Career Roadmap
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Gemini will synthesize your resume, verified skills, and target role into concrete phases with actionable deliverables.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Target Career Role
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {[
                    'Full Stack Developer',
                    'Frontend Developer',
                    'Backend Developer',
                    'DevOps / Cloud Engineer',
                    'Software Architect',
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setTargetRole(r);
                        setCustomRole('');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        targetRole === r && !customRole
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="Or enter custom role..."
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Current Level
                  </label>
                  <select
                    value={currentLevel}
                    onChange={(e) => setCurrentLevel(e.target.value)}
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50"
                  >
                    <option value="Entry-Level">Entry-Level (Junior)</option>
                    <option value="Mid-Level">Mid-Level</option>
                    <option value="Senior">Senior</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Study Hours / Week
                  </label>
                  <select
                    value={weeklyStudyHours}
                    onChange={(e) => setWeeklyStudyHours(Number(e.target.value))}
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50"
                  >
                    <option value={5}>5 hrs/week (Casual)</option>
                    <option value={10}>10 hrs/week (Standard)</option>
                    <option value={20}>20 hrs/week (Intensive)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target Duration
                  </label>
                  <select
                    value={estimatedDuration}
                    onChange={(e) => setEstimatedDuration(e.target.value)}
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-slate-50"
                  >
                    <option value="8 weeks">8 weeks</option>
                    <option value="16 weeks">16 weeks (Recommended)</option>
                    <option value="24 weeks">24 weeks (Comprehensive)</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                {roadmaps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowGenerator(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Synthesizing Learning Phases...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Learning Roadmap</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Active Roadmap View */
          currentRoadmap && (
            <div className="space-y-6">
              {/* Progress Summary Card */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 uppercase tracking-wider">
                      <TrendingUp className="w-4 h-4 text-indigo-600" />
                      <span>Active Roadmap</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                      Target Role: {currentRoadmap.targetRole}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Estimated Duration: {currentRoadmap.estimatedDuration} • {currentRoadmap.weeklyStudyHours} hrs/week pace
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {currentRoadmap.overallProgress}%
                      </span>
                      <p className="text-[11px] font-semibold text-slate-400">Total Completion</p>
                    </div>

                    {/* Switch roadmaps dropdown if multiple */}
                    {roadmaps.length > 1 && (
                      <select
                        value={currentRoadmap._id}
                        onChange={(e) => {
                          const found = roadmaps.find((r) => r._id === e.target.value);
                          if (found) setCurrentRoadmap(found);
                        }}
                        className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        {roadmaps.map((r) => (
                          <option key={r._id} value={r._id}>
                            {r.targetRole} ({r.overallProgress}%)
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${currentRoadmap.overallProgress}%` }}
                  />
                </div>
              </div>

              {/* Sequential Learning Phases */}
              <div className="space-y-4">
                {currentRoadmap.phases?.map((phase, pIdx) => {
                  const isExpanded = Boolean(expandedPhases[pIdx]);
                  const completedTopics = phase.topics?.filter((t) => t.completed).length || 0;
                  const totalTopics = phase.topics?.length || 0;

                  return (
                    <div
                      key={pIdx}
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all"
                    >
                      {/* Phase Header */}
                      <div
                        onClick={() => togglePhaseAccordion(pIdx)}
                        className="p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-extrabold text-xs shrink-0">
                            P{phase.phaseNumber || pIdx + 1}
                          </div>
                          <div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                              {phase.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {phase.estimatedWeeks} weeks • {completedTopics}/{totalTopics} topics completed
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="hidden sm:flex items-center gap-1.5 flex-wrap max-w-xs">
                            {phase.skills?.slice(0, 3).map((sk, skIdx) => (
                              <span
                                key={skIdx}
                                className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                      </div>

                      {/* Phase Expanded Content */}
                      {isExpanded && (
                        <div className="px-5 pb-6 sm:px-6 sm:pb-8 pt-2 border-t border-slate-100 space-y-6">
                          {phase.description && (
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {phase.description}
                            </p>
                          )}

                          {/* Topics Checklist */}
                          {phase.topics?.length > 0 && (
                            <div className="space-y-3">
                              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                <Code2 className="w-4 h-4 text-indigo-600" />
                                <span>Core Mastery Topics</span>
                              </h5>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {phase.topics.map((topic, tIdx) => (
                                  <div
                                    key={tIdx}
                                    onClick={() =>
                                      handleToggleItem(pIdx, 'topic', tIdx, topic.completed)
                                    }
                                    className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2.5 transition-all cursor-pointer ${
                                      topic.completed
                                        ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950 line-through opacity-80'
                                        : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:bg-white'
                                    }`}
                                  >
                                    {topic.completed ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                                    )}
                                    <span>{topic.name}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Practical Projects */}
                          {phase.practicalProjects?.length > 0 && (
                            <div className="space-y-3">
                              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                <FolderGit2 className="w-4 h-4 text-indigo-600" />
                                <span>Portfolio Deliverables</span>
                              </h5>
                              <div className="space-y-2.5">
                                {phase.practicalProjects.map((proj, projIdx) => (
                                  <div
                                    key={projIdx}
                                    className={`p-4 rounded-xl border text-xs space-y-2 transition-all ${
                                      proj.completed
                                        ? 'border-emerald-200 bg-emerald-50/40'
                                        : 'border-slate-200 bg-slate-50/50'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-slate-900 text-xs sm:text-sm">
                                        {proj.title}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleToggleItem(pIdx, 'project', projIdx, proj.completed)
                                        }
                                        className={`px-3 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                          proj.completed
                                            ? 'bg-emerald-600 text-white border-emerald-600'
                                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                                        }`}
                                      >
                                        {proj.completed ? 'Completed ✓' : 'Mark Completed'}
                                      </button>
                                    </div>
                                    <p className="text-slate-600 leading-relaxed">
                                      {proj.description}
                                    </p>
                                    {proj.deliverables?.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5 pt-1">
                                        {proj.deliverables.map((d, dIdx) => (
                                          <span
                                            key={dIdx}
                                            className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] text-slate-600 font-mono"
                                          >
                                            {d}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Resources & Docs */}
                          {phase.resources?.length > 0 && (
                            <div className="space-y-3">
                              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-indigo-600" />
                                <span>Vetted Learning Resources</span>
                              </h5>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {phase.resources.map((res, rIdx) => (
                                  <div
                                    key={rIdx}
                                    className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1 text-xs"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-slate-900">{res.title}</span>
                                      {res.url ? (
                                        <a
                                          href={res.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-[11px] font-semibold"
                                        >
                                          <span>Docs</span>
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      ) : (
                                        <span className="text-[10px] text-slate-400 font-medium">
                                          {res.platform}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-slate-500">{res.explanation}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Milestones */}
                          {phase.milestones?.length > 0 && (
                            <div className="space-y-2 pt-2">
                              <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                <Award className="w-4 h-4 text-indigo-600" />
                                <span>Phase Exit Criteria (Milestones)</span>
                              </h5>
                              <div className="space-y-1.5">
                                {phase.milestones.map((m, mIdx) => (
                                  <div
                                    key={m.id || mIdx}
                                    onClick={() =>
                                      handleToggleItem(pIdx, 'milestone', mIdx, m.completed)
                                    }
                                    className={`p-3 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-all ${
                                      m.completed
                                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                                        : 'bg-slate-50/40 border-slate-200 text-slate-800 hover:bg-white'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      {m.completed ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                      ) : (
                                        <Circle className="w-4 h-4 text-slate-400" />
                                      )}
                                      <span className="font-semibold">{m.title}</span>
                                    </div>
                                    <span className="text-[11px] text-slate-500 italic">
                                      {m.criteria}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Personal Phase Notes */}
                          <div className="space-y-2 pt-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700">
                                Personal Study Notes
                              </span>
                              <button
                                type="button"
                                onClick={() => handleSaveNotes(pIdx)}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save Notes</span>
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={phaseNotes[pIdx] || ''}
                              onChange={(e) =>
                                setPhaseNotes({ ...phaseNotes, [pIdx]: e.target.value })
                              }
                              placeholder="Record personal notes, questions, or repo URLs for this phase..."
                              className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )
        )}
      </div>
    </DashboardLayout>
  );
};

export default CareerRoadmap;
