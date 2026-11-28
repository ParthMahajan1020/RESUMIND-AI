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
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Loader2,
  Plus,
  ExternalLink,
  Save,
  AlertCircle,
  Compass,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import careerRoadmapService from '../../services/careerRoadmapService.js';
import { MetricRing } from '../../components/visual/MetricRing.jsx';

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
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-slate-200/60 dark:border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold w-fit mb-1.5">
              <Compass className="w-3.5 h-3.5 text-indigo-500" />
              <span>Career Roadmap</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Milestone Curriculum & Growth Path
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/career-progress"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <span>Progress Dashboard</span>
            </Link>

            {roadmaps.length > 0 && !showGenerator && (
              <>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer disabled:opacity-50 transition-colors"
                  title="Regenerate roadmap with latest data"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                  <span>Regenerate</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGenerator(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm cursor-pointer transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Path</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Generator Form View */}
        {showGenerator ? (
          <div className="max-w-2xl mx-auto glass-panel p-6 sm:p-7 space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Design Targeted Career Roadmap
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Targeted phases and actionable milestones.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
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
                          ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-xs'
                          : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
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
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Current Level
                  </label>
                  <select
                    value={currentLevel}
                    onChange={(e) => setCurrentLevel(e.target.value)}
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Entry-Level">Entry-Level (Junior)</option>
                    <option value="Mid-Level">Mid-Level</option>
                    <option value="Senior">Senior</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Study Hours / Week
                  </label>
                  <select
                    value={weeklyStudyHours}
                    onChange={(e) => setWeeklyStudyHours(Number(e.target.value))}
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value={5}>5 hrs/week (Casual)</option>
                    <option value={10}>10 hrs/week (Standard)</option>
                    <option value={20}>20 hrs/week (Intensive)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Target Duration
                  </label>
                  <select
                    value={estimatedDuration}
                    onChange={(e) => setEstimatedDuration(e.target.value)}
                    className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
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
              {/* Progress Summary Card with MetricRing */}
              <div className="glass-panel p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    <TrendingUp className="w-4 h-4 text-indigo-500" />
                    <span>Curriculum Strategy</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Target Role: {currentRoadmap.targetRole}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Duration: {currentRoadmap.estimatedDuration} • {currentRoadmap.weeklyStudyHours} hrs/week pace
                  </p>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <MetricRing
                    score={currentRoadmap.overallProgress || 0}
                    size={90}
                    strokeWidth={7}
                    label="Progress"
                    color={(currentRoadmap.overallProgress || 0) >= 80 ? 'emerald' : 'indigo'}
                  />

                  {/* Switch roadmaps dropdown if multiple */}
                  {roadmaps.length > 1 && (
                    <select
                      value={currentRoadmap._id}
                      onChange={(e) => {
                        const found = roadmaps.find((r) => r._id === e.target.value);
                        if (found) setCurrentRoadmap(found);
                      }}
                      className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white"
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

              {/* Sequential Learning Phases with Connected Vertical Timeline */}
              <div className="space-y-4 relative">
                {currentRoadmap.phases?.map((phase, pIdx) => {
                  const isExpanded = Boolean(expandedPhases[pIdx]);
                  const completedTopics = phase.topics?.filter((t) => t.completed).length || 0;
                  const totalTopics = phase.topics?.length || 0;
                  const isPhaseComplete = totalTopics > 0 && completedTopics === totalTopics;

                  return (
                    <div
                      key={pIdx}
                      className="glass-panel overflow-hidden transition-all"
                    >
                      {/* Phase Header */}
                      <div
                        onClick={() => togglePhaseAccordion(pIdx)}
                        className="p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/40 dark:hover:bg-slate-900/40 transition-colors"
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                              isPhaseComplete
                                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                : 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                            }`}
                          >
                            P{phase.phaseNumber || pIdx + 1}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                              {phase.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {phase.estimatedWeeks} wks • {completedTopics}/{totalTopics} milestones
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="hidden sm:flex items-center gap-1.5 flex-wrap max-w-xs">
                            {phase.skills?.slice(0, 3).map((sk, skIdx) => (
                              <span
                                key={skIdx}
                                className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-500/10 text-slate-600 dark:text-slate-400"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                      </div>

                      {/* Phase Expanded Content */}
                      {isExpanded && (
                        <div className="px-5 pb-6 pt-2 border-t border-slate-200/50 dark:border-slate-800/50 space-y-5">
                          {phase.description && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                              {phase.description}
                            </p>
                          )}

                          {/* Topics Checklist */}
                          {phase.topics?.length > 0 && (
                            <div className="space-y-2.5">
                              <h5 className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Mastery Milestones</span>
                              </h5>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {phase.topics.map((topic, tIdx) => (
                                  <div
                                    key={tIdx}
                                    onClick={() =>
                                      handleToggleItem(pIdx, 'topic', tIdx, topic.completed)
                                    }
                                    className={`p-2.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 transition-all cursor-pointer ${
                                      topic.completed
                                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 line-through opacity-80'
                                        : 'border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                                    }`}
                                  >
                                    {topic.completed ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                    ) : (
                                      <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    )}
                                    <span>{topic.name}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Practical Projects */}
                          {phase.practicalProjects?.length > 0 && (
                            <div className="space-y-2.5">
                              <h5 className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <FolderGit2 className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Portfolio Deliverables</span>
                              </h5>
                              <div className="space-y-2">
                                {phase.practicalProjects.map((proj, projIdx) => (
                                  <div
                                    key={projIdx}
                                    className={`p-3.5 rounded-xl border text-xs space-y-1.5 transition-all ${
                                      proj.completed
                                        ? 'border-emerald-500/20 bg-emerald-500/5'
                                        : 'border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-slate-900 dark:text-white text-xs">
                                        {proj.title}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleToggleItem(pIdx, 'project', projIdx, proj.completed)
                                        }
                                        className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                                          proj.completed
                                            ? 'bg-emerald-600 text-white border-emerald-600'
                                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-100'
                                        }`}
                                      >
                                        {proj.completed ? 'Completed ✓' : 'Mark Done'}
                                      </button>
                                    </div>
                                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
                                      {proj.description}
                                    </p>
                                    {proj.deliverables?.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                                        {proj.deliverables.map((d, dIdx) => (
                                          <span
                                            key={dIdx}
                                            className="px-2 py-0.5 rounded bg-slate-500/10 text-[10px] text-slate-600 dark:text-slate-400 font-mono"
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
                            <div className="space-y-2.5">
                              <h5 className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Resources</span>
                              </h5>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {phase.resources.map((res, rIdx) => (
                                  <div
                                    key={rIdx}
                                    className="p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 space-y-0.5 text-xs"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-slate-900 dark:text-white">{res.title}</span>
                                      {res.url ? (
                                        <a
                                          href={res.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-indigo-500 hover:text-indigo-400 flex items-center gap-1 text-[10px] font-semibold"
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
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{res.explanation}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Personal Phase Notes */}
                          <div className="space-y-2 pt-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                                Notes & Repos
                              </span>
                              <button
                                type="button"
                                onClick={() => handleSaveNotes(pIdx)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-500 hover:text-indigo-400 cursor-pointer"
                              >
                                <Save className="w-3 h-3" />
                                <span>Save</span>
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={phaseNotes[pIdx] || ''}
                              onChange={(e) =>
                                setPhaseNotes({ ...phaseNotes, [pIdx]: e.target.value })
                              }
                              placeholder="Record personal notes or repo URLs..."
                              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
