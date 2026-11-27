import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Award,
  Video,
  TrendingUp,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  Compass,
  Send,
  Layers,
  Building2,
  CheckCircle2,
  ChevronRight,
  PlayCircle,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import FeatureCard from '../../components/dashboard/FeatureCard.jsx';
import ResumeUploadCard from '../../components/dashboard/ResumeUploadCard.jsx';
import RecentActivity from '../../components/dashboard/RecentActivity.jsx';
import resumeService from '../../services/resumeService.js';
import careerProgressService from '../../services/careerProgressService.js';
import jobApplicationService from '../../services/jobApplicationService.js';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    resumesUploaded: 0,
    resumeAnalyses: 0,
    jobMatches: 0,
    interviewSessions: 0,
  });
  const [careerOverview, setCareerOverview] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [applicationStats, setApplicationStats] = useState({ total: 0, interviewRate: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([
      resumeService.getStats(),
      resumeService.getHistory(),
      careerProgressService.getOverview(),
      jobApplicationService.getAnalytics ? jobApplicationService.getAnalytics().catch(() => null) : Promise.resolve(null),
    ]).then(([statsData, historyData, progressData, appAnalyticsData]) => {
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
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const latestResume = resumes.length > 0 ? resumes[0] : null;
  const readinessScore = careerOverview?.careerReadinessScore || 0;

  // Determine Next Best Action
  const getNextAction = () => {
    if (resumes.length === 0) {
      return {
        title: 'Upload your primary resume',
        desc: 'Unlock automated ATS scoring, recruiter screenings, and tailored roadmaps.',
        cta: 'Upload Resume',
        link: '/resume-analysis',
        icon: FileText,
      };
    }
    if (!careerOverview?.verifiedSkillsCount || careerOverview.verifiedSkillsCount === 0) {
      return {
        title: 'Benchmark your claimed skills',
        desc: 'Take an adaptive technical quiz to earn verified competency badges.',
        cta: 'Verify Skills',
        link: '/skill-lab',
        icon: ShieldCheck,
      };
    }
    if (!careerOverview?.totalInterviewsCompleted || careerOverview.totalInterviewsCompleted === 0) {
      return {
        title: 'Practice mock technical interview',
        desc: 'Complete an interactive Bar Raiser session with real-time AI feedback.',
        cta: 'Start Interview',
        link: '/interview',
        icon: Video,
      };
    }
    return {
      title: 'Run AI Recruiter Screening',
      desc: 'Test your resume against 6-second recruiter scans and eliminate red flags.',
      cta: 'Simulate Recruiter',
      link: '/recruiter-simulator',
      icon: UserCheck,
    };
  };

  const nextAction = getNextAction();

  // Workflow Pipeline Stages
  const pipelineSteps = [
    {
      label: 'Resume Ingest',
      status: resumes.length > 0 ? 'COMPLETED' : 'PENDING',
      subtext: resumes.length > 0 ? `${resumes.length} active` : 'Needs upload',
      link: '/resume-analysis',
      icon: FileText,
    },
    {
      label: 'ATS Audit',
      status: resumes.length > 0 ? 'COMPLETED' : 'PENDING',
      subtext: resumes.length > 0 ? 'Diagnostics ready' : 'Awaiting file',
      link: '/resume-analysis',
      icon: Sparkles,
    },
    {
      label: 'Skill Benchmark',
      status: (careerOverview?.verifiedSkillsCount || 0) > 0 ? 'COMPLETED' : 'IN_PROGRESS',
      subtext: `${careerOverview?.verifiedSkillsCount || 0} badges earned`,
      link: '/skill-lab',
      icon: Award,
    },
    {
      label: 'Recruiter Sim',
      status: 'AVAILABLE',
      subtext: 'Screening ready',
      link: '/recruiter-simulator',
      icon: UserCheck,
    },
    {
      label: 'Applications',
      status: applicationStats.total > 0 ? 'COMPLETED' : 'IN_PROGRESS',
      subtext: `${applicationStats.total} tracked`,
      link: '/applications',
      icon: Layers,
    },
  ];

  const featureCards = [
    {
      title: 'Resume Intelligence',
      description: 'Audit resume against ATS benchmarks and fix missing keywords.',
      icon: FileText,
      status: 'Active',
      link: '/resume-analysis',
      actionLabel: 'Audit ATS',
      color: 'from-blue-500 to-indigo-600',
    },
    {
      title: 'AI Recruiter Simulator',
      description: 'Experience 6-second recruiter scans and actionable fix suggestions.',
      icon: UserCheck,
      status: 'Active',
      link: '/recruiter-simulator',
      actionLabel: 'Simulate',
      color: 'from-rose-500 to-orange-600',
    },
    {
      title: 'Smart Job Discovery',
      description: 'Discover vetted roles with live profile compatibility scoring.',
      icon: Compass,
      status: 'Active',
      link: '/jobs',
      actionLabel: 'Find Jobs',
      color: 'from-cyan-500 to-blue-600',
    },
    {
      title: 'AI Application Assistant',
      description: 'Generate cover letters, recruiter pitches, and STAR answers.',
      icon: Send,
      status: 'Active',
      link: '/application-assistant',
      actionLabel: 'Draft Assets',
      color: 'from-teal-500 to-emerald-600',
    },
    {
      title: 'Application Pipeline',
      description: 'Visual Kanban tracker for applications, rounds, and follow-ups.',
      icon: Layers,
      status: 'Active',
      link: '/applications',
      actionLabel: 'Kanban Board',
      color: 'from-indigo-500 to-blue-600',
    },
    {
      title: 'Skill Verification Lab',
      description: 'Validate claimed proficiencies with timed diagnostic tests.',
      icon: Award,
      status: 'Active',
      link: '/skill-lab',
      actionLabel: 'Test Skills',
      color: 'from-violet-500 to-purple-600',
    },
    {
      title: 'AI Interview Room',
      description: 'Interactive multi-turn technical and behavioral mock sessions.',
      icon: Video,
      status: 'Active',
      link: '/interview',
      actionLabel: 'Practice Now',
      color: 'from-purple-500 to-pink-600',
    },
    {
      title: 'Career Roadmap',
      description: 'Step-by-step milestone tracking personalized to target jobs.',
      icon: TrendingUp,
      status: 'Active',
      link: '/career-roadmap',
      actionLabel: 'View Path',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Company Intelligence',
      description: 'Employer tech stacks, interview questions, and reverse queries.',
      icon: Building2,
      status: 'Active',
      link: '/company-intelligence',
      actionLabel: 'Research',
      color: 'from-violet-500 to-indigo-600',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Modern SaaS Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white border border-slate-800 shadow-xl"
        >
          {/* Subtle background glow */}
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-bold border border-indigo-400/20">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>AI Career Intelligence</span>
                <span className="w-1 h-1 rounded-full bg-indigo-400" />
                <span className="text-slate-300 font-normal">
                  {user?.targetRole || 'Full Stack Engineer'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Your Career. Your Progress.
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 font-normal max-w-xl leading-relaxed">
                Welcome, <span className="font-bold text-white">{user?.fullName || 'Candidate'}</span>. Benchmark skills, simulate recruiter reviews, and track your pipeline.
              </p>
            </div>

            {/* Circular Readiness Gauge Card */}
            <Link
              to="/career-progress"
              className="group shrink-0 flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md transition-all duration-150 cursor-pointer self-start md:self-auto"
            >
              <div className="relative w-16 h-16 flex items-center justify-center">
                {/* SVG circular progress ring */}
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-white/10"
                    fill="transparent"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeDasharray={163.36}
                    strokeDashoffset={163.36 - (163.36 * readinessScore) / 100}
                    className="text-indigo-400 transition-all duration-700 ease-out"
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <span className="absolute text-sm font-black text-white">
                  {readinessScore}%
                </span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider block">
                  Readiness Index
                </span>
                <p className="text-xs font-semibold text-slate-200 group-hover:text-white flex items-center gap-1">
                  View Analytics <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </p>
              </div>
            </Link>
          </div>
        </motion.div>

        {/* Interactive Career Journey Diagram */}
        <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Career Journey Pipeline
            </h2>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              Interactive Workflow
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {pipelineSteps.map((step, idx) => {
              const Icon = step.icon;
              const isDone = step.status === 'COMPLETED';
              return (
                <Link
                  key={step.label}
                  to={step.link}
                  className={`group relative p-3 rounded-xl border transition-all duration-150 flex flex-col justify-between ${
                    isDone
                      ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200/70 dark:border-indigo-900/40 hover:border-indigo-300'
                      : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800/70 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                      0{idx + 1}
                    </span>
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        {step.label}
                      </p>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                      {step.subtext}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Smart Next Best Action Bar */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/20 border border-indigo-200/60 dark:border-indigo-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs shadow-indigo-600/30">
              <PlayCircle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider block">
                Recommended Next Step
              </span>
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                {nextAction.title}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {nextAction.desc}
              </p>
            </div>
          </div>

          <Link
            to={nextAction.link}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 dark:hover:bg-indigo-500 shadow-md shadow-indigo-600/20 flex items-center gap-1.5 transition-all self-end sm:self-auto shrink-0 cursor-pointer"
          >
            <span>{nextAction.cta}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Resumes Uploaded"
            value={loading ? '...' : stats.resumesUploaded}
            subtitle="Verified documents"
            trend="+100% indexed"
            icon={FileText}
            color="indigo"
          />
          <StatCard
            title="Verified Skills"
            value={careerOverview?.verifiedSkillsCount || 0}
            subtitle="Benchmark tested"
            trend="Lab certified"
            icon={ShieldCheck}
            color="violet"
          />
          <StatCard
            title="Interview Rating"
            value={
              careerOverview?.averageInterviewScore != null
                ? `${careerOverview.averageInterviewScore}%`
                : '—'
            }
            subtitle={`${careerOverview?.totalInterviewsCompleted || 0} mock sessions`}
            trend="Bar-Raiser"
            icon={Video}
            color="emerald"
          />
          <StatCard
            title="Active Applications"
            value={applicationStats.total}
            subtitle="Kanban pipeline"
            trend={`${applicationStats.interviewRate}% interview`}
            icon={Layers}
            color="amber"
          />
        </div>

        {/* Split Section: Resume Card & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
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
          <div>
            <RecentActivity resumes={resumes} />
          </div>
        </div>

        {/* Career Intelligence Modules Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                AI Career Modules
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Specialized screening, preparation, and discovery engines.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
