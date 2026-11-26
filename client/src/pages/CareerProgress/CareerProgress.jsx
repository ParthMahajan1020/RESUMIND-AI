import { useState, useEffect } from 'react';
import {
  TrendingUp,
  Sparkles,
  ShieldCheck,
  Award,
  Video,
  Clock,
  ArrowRight,
  Lightbulb,
  ChevronRight,
  Loader2,
  AlertTriangle,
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
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b border-slate-200/80 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold w-fit mb-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Phase 3D: Career Progress Tracker</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Career Readiness & Growth Tracker
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Consolidated career intelligence synthesizing your resume quality, verified technical competencies, interview readiness, and roadmap milestones.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Synthesizing career readiness data...</p>
          </div>
        ) : (
          <>
            {/* Career Readiness Score Hero Card */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-950/10 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
                <div className="space-y-2 max-w-xl">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-200 border border-indigo-400/20 uppercase tracking-wider">
                    Internal Preparation Index
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Career Readiness Index: {readinessScore}/100
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                    This index dynamically aggregates your verified skills, mock interview performance, and curriculum milestones. It represents your internal preparation progress across RESUMIND AI.
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-center">
                    <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-tr from-white via-indigo-200 to-indigo-400">
                      {readinessScore}%
                    </span>
                    <p className="text-[11px] font-semibold text-slate-400 mt-1">Growth Score</p>
                  </div>
                </div>
              </div>

              {/* Pillars Breakdown Pill Row */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Dynamic Weighted Components:
                </p>
                {(!overview?.scorePillars || overview.scorePillars.length === 0) ? (
                  <p className="text-xs text-slate-400 italic">
                    Complete your first resume analysis, skill assessment, or mock interview to activate weighted readiness components.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {overview.scorePillars.map((pillar, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-300">
                          <span className="font-semibold truncate">{pillar.label}</span>
                          <span className="text-indigo-300 font-bold">{pillar.score ?? 0}%</span>
                        </div>
                        <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-indigo-400 h-1.5 rounded-full"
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
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Verified Skills
                  </p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {overview?.verifiedSkillsCount ?? 0}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    of {overview?.totalAssessmentsCompleted ?? 0} assessed
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Avg Skill Score
                  </p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {overview?.averageSkillAssessmentScore != null
                      ? `${overview.averageSkillAssessmentScore}%`
                      : '—'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Benchmark accuracy</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                  <Award className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Avg Interview Rating
                  </p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {overview?.averageInterviewScore != null
                      ? `${overview.averageInterviewScore}%`
                      : '—'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {overview?.totalInterviewsCompleted ?? 0} mock sessions
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
                  <Video className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Milestones Cleared
                  </p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {overview?.completedMilestonesCount ?? 0}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {overview?.averageRoadmapProgress != null
                      ? `${overview.averageRoadmapProgress}% curriculum progress`
                      : 'Curriculum pace'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Charts Row: Skills Trends & Interview Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Skill Performance Chart */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                      Skill Assessment Trends
                    </h4>
                    <p className="text-xs text-slate-500">Historical benchmark assessment scores</p>
                  </div>
                  <Link
                    to="/skill-lab"
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    Lab <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {skillTrends.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 space-y-2">
                    <ShieldCheck className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs">Take an assessment in Skill Lab to plot your trajectory.</p>
                  </div>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={skillTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            borderColor: '#e2e8f0',
                            borderRadius: '0.75rem',
                            fontSize: '12px',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#4f46e5"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#4f46e5' }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Interview Performance Chart */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                      Mock Interview Ratings
                    </h4>
                    <p className="text-xs text-slate-500">Bar Raiser simulation score history</p>
                  </div>
                  <Link
                    to="/interview"
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    Room <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {interviewTrends.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 space-y-2">
                    <Video className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="text-xs">Complete a mock interview to track communication ratings.</p>
                  </div>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={interviewTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            borderColor: '#e2e8f0',
                            borderRadius: '0.75rem',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="overallScore" fill="#818cf8" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Data-Driven Actionable Recommendations */}
            {recommendations.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
                <h4 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>Targeted Career Preparation Actions</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {recommendations.map((rec, idx) => (
                    <Link
                      key={idx}
                      to={rec.link || '#'}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex items-start justify-between gap-3 group"
                    >
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                          {rec.category}
                        </span>
                        <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                          {rec.action}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0 mt-1 transition-colors" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Real Unified Activity Timeline */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                  Unified Career Activity Timeline
                </h4>
                <span className="text-xs font-semibold text-slate-400">
                  {timelineEvents.length} events logged
                </span>
              </div>

              {timelineEvents.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <Clock className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs">No career activities recorded yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {timelineEvents.map((evt, idx) => (
                    <div key={idx} className="py-3.5 flex items-start justify-between gap-3 text-xs">
                      <div className="flex items-start gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{evt.title}</span>
                            <span className="px-2 py-0.2 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600">
                              {evt.badge}
                            </span>
                          </div>
                          <p className="text-slate-500 mt-0.5">{evt.description}</p>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">
                        {evt.timestamp
                          ? new Date(evt.timestamp).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Recently'}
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
