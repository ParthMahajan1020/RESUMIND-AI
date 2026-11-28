import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Award,
  Video,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  Compass,
  Send,
  Layers,
  Building2,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../hooks/useTheme.js';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import FeatureCard from '../../components/dashboard/FeatureCard.jsx';
import ResumeUploadCard from '../../components/dashboard/ResumeUploadCard.jsx';
import RecentActivity from '../../components/dashboard/RecentActivity.jsx';
import MetricRing from '../../components/visual/MetricRing.jsx';
import CareerPathVisualizer from '../../components/visual/CareerPathVisualizer.jsx';
import SkillRadarGraph from '../../components/visual/SkillRadarGraph.jsx';
import resumeService from '../../services/resumeService.js';
import careerProgressService from '../../services/careerProgressService.js';
import jobApplicationService from '../../services/jobApplicationService.js';
import { recruiterSimulatorService } from '../../services/recruiterSimulatorService.js';

export const Dashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const [stats, setStats] = useState({ resumesUploaded: 0 });
  const [careerOverview, setCareerOverview] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [applicationStats, setApplicationStats] = useState({ total: 0, interviewRate: 0 });
  const [hasRecruiterScreen, setHasRecruiterScreen] = useState(false);
  const [radarSkills, setRadarSkills] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([
      resumeService.getStats(),
      resumeService.getHistory(),
      careerProgressService.getOverview(),
      jobApplicationService.getAnalytics ? jobApplicationService.getAnalytics().catch(() => null) : Promise.resolve(null),
      recruiterSimulatorService.getReviews ? recruiterSimulatorService.getReviews().catch(() => ({ reviews: [] })) : Promise.resolve(null),
      careerProgressService.getSkillProgress ? careerProgressService.getSkillProgress().catch(() => ({ skillTrends: [] })) : Promise.resolve(null),
    ]).then(([statsData, historyData, progressData, appAnalyticsData, reviewsData, skillsData]) => {
      if (!isMounted) return;
      if (statsData.status === 'fulfilled' && statsData.value?.success) {
        setStats(statsData.value.stats);
      }
      if (historyData.status === 'fulfilled' && historyData.value?.success) {
        setResumes(historyData.value.resumes || []);
      }
      if (progressData.status === 'fulfilled' && progressData.value?.success) {
        setCareerOverview(progressData.value.overview);
      }
      if (appAnalyticsData.status === 'fulfilled' && appAnalyticsData.value?.success) {
        setApplicationStats(appAnalyticsData.value.analytics || { total: 0, interviewRate: 0 });
      }
      if (reviewsData.status === 'fulfilled' && reviewsData.value?.reviews?.length > 0) {
        setHasRecruiterScreen(true);
      }
      if (skillsData.status === 'fulfilled' && skillsData.value?.skillTrends?.length >= 3) {
        const mapped = skillsData.value.skillTrends.slice(0, 6).map((s) => ({
          subject: s.skill,
          value: s.score,
        }));
        setRadarSkills(mapped);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const latestResume = resumes.length > 0 ? resumes[0] : null;
  const readinessScore = careerOverview?.careerReadinessScore || 0;

  // Next Best Action (Single punchy line with 1-click CTA)
  const getNextAction = () => {
    if (resumes.length === 0) {
      return {
        title: 'Upload primary resume',
        cta: 'Upload Resume',
        link: '/resume-analysis',
      };
    }
    if (!careerOverview?.verifiedSkillsCount || careerOverview.verifiedSkillsCount === 0) {
      return {
        title: 'Benchmark technical competencies',
        cta: 'Verify Skills',
        link: '/skill-lab',
      };
    }
    if (!careerOverview?.totalInterviewsCompleted || careerOverview.totalInterviewsCompleted === 0) {
      return {
        title: 'Practice Bar-Raiser mock interview',
        cta: 'Start Interview',
        link: '/interview',
      };
    }
    return {
      title: 'Simulate recruiter screening for target role',
      cta: 'Simulate Recruiter',
      link: '/recruiter-simulator',
    };
  };

  const nextAction = getNextAction();

  const featureCards = [
    {
      title: 'Resume ATS',
      description: 'Instant 60-metric audit',
      icon: FileText,
      link: '/resume-analysis',
      actionLabel: 'Audit',
      color: 'from-blue-500 to-indigo-600',
    },
    {
      title: 'Recruiter Sim',
      description: '6-second hiring scan',
      icon: UserCheck,
      link: '/recruiter-simulator',
      actionLabel: 'Simulate',
      color: 'from-rose-500 to-orange-600',
    },
    {
      title: 'Job Discovery',
      description: 'Vetted role matches',
      icon: Compass,
      link: '/jobs',
      actionLabel: 'Discover',
      color: 'from-cyan-500 to-blue-600',
    },
    {
      title: 'Application AI',
      description: 'Targeted pitches & cover',
      icon: Send,
      link: '/application-assistant',
      actionLabel: 'Draft',
      color: 'from-teal-500 to-emerald-600',
    },
    {
      title: 'Pipeline Kanban',
      description: 'Funnel & interview dates',
      icon: Layers,
      link: '/applications',
      actionLabel: 'Funnel',
      color: 'from-indigo-500 to-blue-600',
    },
    {
      title: 'Skill Lab',
      description: 'Timed proof-of-work tests',
      icon: Award,
      link: '/skill-lab',
      actionLabel: 'Benchmark',
      color: 'from-violet-500 to-purple-600',
    },
    {
      title: 'Interview Room',
      description: 'Bar-Raiser mock sessions',
      icon: Video,
      link: '/interview',
      actionLabel: 'Practice',
      color: 'from-purple-500 to-pink-600',
    },
    {
      title: 'Career Roadmap',
      description: 'Milestone progression path',
      icon: TrendingUp,
      link: '/career-roadmap',
      actionLabel: 'Roadmap',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Company Intel',
      description: 'Employer stack & questions',
      icon: Building2,
      link: '/company-intelligence',
      actionLabel: 'Research',
      color: 'from-violet-500 to-indigo-600',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Top Hero Composition: Gauge + Next Action Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Circular Readiness Index Gauge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-4 glass-panel-elevated rounded-3xl p-6 flex flex-col items-center justify-between text-center space-y-4"
          >
            <div className="w-full flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Readiness Index
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Live Metric
              </span>
            </div>

            <MetricRing score={readinessScore} size={150} label="Readiness" color="indigo" />

            <Link
              to="/career-progress"
              className="w-full py-2 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200/80 dark:border-indigo-900/60 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>View Progress Breakdown</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          {/* Right Hero: Welcome Banner + Radar Breakdown + Next Action */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
            <div className="glass-panel-elevated rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  {user?.targetRole || 'Full Stack Engineer'}
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  Welcome back, {user?.fullName?.split(' ')[0] || 'Candidate'}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Real-time career intelligence & interview readiness engine.
                </p>
              </div>

              {/* Action Banner */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 flex items-center gap-3 shrink-0">
                <div className="text-right hidden sm:block">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block">
                    Next Recommended
                  </span>
                  <span className="text-xs font-black text-slate-900 dark:text-white block truncate max-w-[200px]">
                    {nextAction.title}
                  </span>
                </div>
                <Link
                  to={nextAction.link}
                  className="px-4 py-2 rounded-xl text-xs font-black bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/25 flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>{nextAction.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Micro KPI Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                title="Resumes"
                value={loading ? '...' : stats.resumesUploaded}
                subtitle="ATS Synced"
                trend="+100%"
                icon={FileText}
                color="indigo"
              />
              <StatCard
                title="Verified"
                value={careerOverview?.verifiedSkillsCount || 0}
                subtitle="Lab Badges"
                trend="Benchmarked"
                icon={ShieldCheck}
                color="violet"
              />
              <StatCard
                title="Interview"
                value={
                  careerOverview?.averageInterviewScore != null
                    ? `${careerOverview.averageInterviewScore}%`
                    : '—'
                }
                subtitle={`${careerOverview?.totalInterviewsCompleted || 0} Sessions`}
                trend="Bar-Raiser"
                icon={Video}
                color="emerald"
              />
              <StatCard
                title="Pipeline"
                value={applicationStats.total}
                subtitle="Tracked"
                trend={`${applicationStats.interviewRate}% Intv`}
                icon={Layers}
                color="amber"
              />
            </div>
          </div>
        </div>

        {/* Interactive Career Journey Visual Pipeline */}
        <div className="glass-panel-elevated rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between pb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Autonomous Career Pipeline
            </span>
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
              Interactive Nodes
            </span>
          </div>
          <CareerPathVisualizer
            hasResume={resumes.length > 0}
            verifiedSkillsCount={careerOverview?.verifiedSkillsCount || 0}
            interviewRating={careerOverview?.averageInterviewScore || 0}
            hasRecruiterScreen={hasRecruiterScreen}
            applicationCount={applicationStats.total}
          />
        </div>

        {/* Split Section: Skill Competency Radar + Resume Asset + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Skill Radar Diagram */}
          <div className="lg:col-span-4 glass-panel-elevated rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Competency Radar
              </span>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                {radarSkills ? 'Verified Data' : 'Benchmark'}
              </span>
            </div>
            <SkillRadarGraph data={radarSkills || undefined} isDark={isDark} />
            <Link
              to="/skill-lab"
              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center justify-center gap-1 pt-1"
            >
              Verify More Skills in Lab <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Resume Upload Card */}
          <div className="lg:col-span-5">
            <ResumeUploadCard
              latestResume={latestResume}
              count={resumes.length}
              onUploadSuccess={() => {
                resumeService.getHistory().then((data) => {
                  if (data?.success) setResumes(data.resumes || []);
                });
              }}
            />
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-3">
            <RecentActivity resumes={resumes} />
          </div>
        </div>

        {/* Compact AI Career Modules Grid (Minimal Text, Clean Icons) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Specialized AI Engines
            </span>
            <span className="text-[10px] font-bold text-slate-400">
              9 Connected Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {featureCards.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
