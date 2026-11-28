import { useState, useEffect } from 'react';
import {
  TrendingUp,
  ShieldCheck,
  Award,
  Video,
  Clock,
  ArrowRight,
  Lightbulb,
  ChevronRight,
  Loader2,
  AlertTriangle,
  Compass,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import careerProgressService from '../../services/careerProgressService.js';
import { MetricRing } from '../../components/visual/MetricRing.jsx';

export const CareerProgress = () => {
  const [overview, setOverview] = useState(null);
  const [skillTrends, setSkillTrends] = useState([]);
  const [interviewTrends, setInterviewTrends] = useState([]);
  const [timelineEvents, setTimelineEvents] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([
      careerProgressService.getOverview(),
      careerProgressService.getSkillProgress(),
      careerProgressService.getInterviewProgress(),
      careerProgressService.getTimeline(),
      careerProgressService.getRecommendations(),
    ])
      .then(([ovRes, skRes, intRes, timeRes, recRes]) => {
        if (!isMounted) return;
        if (ovRes.status === 'fulfilled' && ovRes.value?.success && ovRes.value.overview) {
          setOverview(ovRes.value.overview);
        }
        if (skRes.status === 'fulfilled' && skRes.value?.success && skRes.value.skillTrends) {
          setSkillTrends(skRes.value.skillTrends);
        }
        if (intRes.status === 'fulfilled' && intRes.value?.success && intRes.value.interviewTrends) {
          setInterviewTrends(intRes.value.interviewTrends);
        }
        if (timeRes.status === 'fulfilled' && timeRes.value?.success && timeRes.value.events) {
          setTimelineEvents(timeRes.value.events);
        }
        if (recRes.status === 'fulfilled' && recRes.value?.success && recRes.value.recommendations) {
          setRecommendations(recRes.value.recommendations);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setErrorMessage(err.message || 'Failed to load career progress data.');
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const readinessScore = overview?.careerReadinessScore || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-4 border-b border-slate-200/60 dark:border-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold w-fit mb-1.5">
              <Compass className="w-3.5 h-3.5 text-indigo-500" />
              <span>Career Trajectory</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Readiness & Velocity Analytics
            </h1>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Synthesizing readiness indicators...</p>
          </div>
        ) : (
          <>
            {/* Career Readiness Score Hero Card with MetricRing */}
            <div className="glass-panel p-6 sm:p-7 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-5 border-b border-slate-200/50 dark:border-slate-800/50">
                <div className="space-y-1.5 max-w-xl">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                    Preparation Index
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Readiness Score
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                    Real-time synthesis across resume ATS benchmark, verified skills, and mock interview performance.
                  </p>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <MetricRing
                    score={readinessScore}
                    size={105}
                    strokeWidth={8}
                    label="Readiness"
                    color={readinessScore >= 80 ? 'emerald' : readinessScore >= 60 ? 'indigo' : 'amber'}
                  />
                </div>
              </div>

              {/* Pillars Breakdown Row */}
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  Core Vectors:
                </p>
                {(!overview?.scorePillars || overview.scorePillars.length === 0) ? (
                  <p className="text-xs text-slate-400 italic">
                    Complete your first resume analysis, skill assessment, or mock interview to activate weighted readiness components.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {overview.scorePillars.map((pillar, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                          <span className="font-medium truncate">{pillar.label}</span>
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold">{pillar.score ?? 0}%</span>
                        </div>
                        <div className="w-full bg-slate-200/50 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-indigo-500 h-1.5 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, pillar.score ?? 0))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Primary Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Verified Skills
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {overview?.verifiedSkillsCount ?? 0}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    of {overview?.totalAssessmentsCompleted ?? 0} tested
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-500">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>

              <div className="glass-panel p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Avg Skill Benchmark
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {overview?.averageSkillAssessmentScore != null
                      ? `${overview.averageSkillAssessmentScore}%`
                      : '—'}
                  </p>
                  <p className="text-[10px] text-slate-500">Accuracy rate</p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Award className="w-5 h-5" />
                </div>
              </div>

              <div className="glass-panel p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Avg Interview Rating
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {overview?.averageInterviewScore != null
                      ? `${overview.averageInterviewScore}%`
                      : '—'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {overview?.totalInterviewsCompleted ?? 0} mock sessions
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
                  <Video className="w-5 h-5" />
                </div>
              </div>

              <div className="glass-panel p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Milestones
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {overview?.completedMilestonesCount ?? 0}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {overview?.averageRoadmapProgress != null
                      ? `${overview.averageRoadmapProgress}% curriculum`
                      : 'Curriculum pace'}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-500">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Charts Row: Skills Trends & Interview Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Skill Performance Chart */}
              <div className="glass-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Skill Assessment Velocity
                    </h4>
                  </div>
                  <Link
                    to="/skill-lab"
                    className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-400 flex items-center gap-1"
                  >
                    Lab <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {skillTrends.length === 0 ? (
                  <div className="py-14 text-center text-slate-400 space-y-2">
                    <ShieldCheck className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-700" />
                    <p className="text-xs">Take an assessment in Skill Lab to plot your trajectory.</p>
                  </div>
                ) : (
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={skillTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            borderColor: '#334155',
                            borderRadius: '0.75rem',
                            fontSize: '11px',
                            color: '#ffffff',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#6366f1"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: '#6366f1' }}
                          activeDot={{ r: 5 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Interview Performance Chart */}
              <div className="glass-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Mock Interview Ratings
                    </h4>
                  </div>
                  <Link
                    to="/interview"
                    className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-400 flex items-center gap-1"
                  >
                    Room <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {interviewTrends.length === 0 ? (
                  <div className="py-14 text-center text-slate-400 space-y-2">
                    <Video className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-700" />
                    <p className="text-xs">Complete a mock interview to track communication ratings.</p>
                  </div>
                ) : (
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={interviewTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            borderColor: '#334155',
                            borderRadius: '0.75rem',
                            fontSize: '11px',
                            color: '#ffffff',
                          }}
                        />
                        <Bar dataKey="overallScore" fill="#818cf8" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div className="glass-panel p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  <span>Targeted Growth Directives</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {recommendations.map((rec, idx) => (
                    <Link
                      key={idx}
                      to={rec.link || '#'}
                      className="p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700 transition-all flex items-start justify-between gap-3 group"
                    >
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">
                          {rec.category}
                        </span>
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {rec.action}
                        </p>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 shrink-0 mt-1 transition-colors" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Unified Activity Timeline */}
            <div className="glass-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Timeline
                </h4>
                <span className="text-[10px] text-slate-400">
                  {timelineEvents.length} events
                </span>
              </div>

              {timelineEvents.length === 0 ? (
                <div className="py-10 text-center text-slate-400">
                  <Clock className="w-5 h-5 mx-auto mb-1 text-slate-300 dark:text-slate-700" />
                  <p className="text-xs">No activity logged</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
                  {timelineEvents.map((evt, idx) => (
                    <div key={idx} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                      <div className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900 dark:text-white">{evt.title}</span>
                            <span className="px-1.5 py-0.2 rounded-md bg-slate-500/10 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                              {evt.badge}
                            </span>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">{evt.description}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {evt.timestamp
                          ? new Date(evt.timestamp).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Recent'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CareerProgress;
