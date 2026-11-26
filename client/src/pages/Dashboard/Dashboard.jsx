import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Award,
  Video,
  TrendingUp,
  FileSpreadsheet,
  Briefcase,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  UserCheck,
  Compass,
  Send,
  Layers,
  Building2,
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([
      resumeService.getStats(),
      resumeService.getHistory(),
      careerProgressService.getOverview(),
    ]).then(([statsData, historyData, progressData]) => {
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
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const latestResume = resumes.length > 0 ? resumes[0] : null;

  const currentDateFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const featureCards = [
    {
      title: 'Resume Intelligence',
      description: 'Audit your resume against ATS algorithms and diagnose key structural and keyword gaps.',
      icon: FileText,
      status: 'Active',
      link: '/resume-analysis',
      actionLabel: 'Launch Audit',
      color: 'from-blue-500 to-indigo-600',
    },
    {
      title: 'Job Match Intelligence',
      description: 'Compare your profile with live job descriptions to measure match percentage and skill deficits.',
      icon: Briefcase,
      status: 'Active',
      link: '/job-matcher',
      actionLabel: 'Launch Matcher',
      color: 'from-indigo-500 to-violet-600',
    },
    {
      title: 'Skill Verification Lab',
      description: 'Prove your claimed competencies with adaptive benchmark quizzes and earn verified skill badges.',
      icon: Award,
      status: 'Active',
      link: '/skill-lab',
      actionLabel: 'Launch Lab',
      color: 'from-violet-500 to-purple-600',
    },
    {
      title: 'AI Interview Room',
      description: 'Practice multi-turn mock interviews with instant Bar Raiser critiques and model answers.',
      icon: Video,
      status: 'Active',
      link: '/interview',
      actionLabel: 'Enter Room',
      color: 'from-purple-500 to-pink-600',
    },
    {
      title: 'Career Roadmap',
      description: 'Discover target roles and execute a personalized, milestone-driven progression track.',
      icon: TrendingUp,
      status: 'Active',
      link: '/career-roadmap',
      actionLabel: 'View Roadmap',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Resume Studio',
      description: 'Create and tailor multiple role-specific resumes using clean, ATS-optimized layout templates.',
      icon: FileSpreadsheet,
      status: 'Active',
      link: '/resume-studio',
      actionLabel: 'Launch Studio',
      color: 'from-amber-500 to-orange-600',
    },
    {
      title: 'AI Recruiter Simulator',
      description: 'Simulate high-stakes recruiter screenings and uncover red flags before applying.',
      icon: UserCheck,
      status: 'Active',
      link: '/recruiter-simulator',
      actionLabel: 'Run Simulation',
      color: 'from-rose-500 to-orange-600',
    },
    {
      title: 'Smart Job Discovery',
      description: 'Browse verified tech opportunities and evaluate instant compatibility against your profile.',
      icon: Compass,
      status: 'Active',
      link: '/jobs',
      actionLabel: 'Explore Jobs',
      color: 'from-cyan-500 to-blue-600',
    },
    {
      title: 'AI Application Assistant',
      description: 'Draft tailored cover letters, recruiter outreach messages, and application email pitches.',
      icon: Send,
      status: 'Active',
      link: '/application-assistant',
      actionLabel: 'Open Assistant',
      color: 'from-teal-500 to-emerald-600',
    },
    {
      title: 'Application Tracker',
      description: 'Centralized Kanban board for organizing applications, interview rounds, and follow-up deadlines.',
      icon: Layers,
      status: 'Active',
      link: '/applications',
      actionLabel: 'Open Pipeline',
      color: 'from-indigo-500 to-blue-600',
    },
    {
      title: 'Company Intelligence',
      description: 'Research tech stacks, engineering culture, and generate strategic reverse questions for employers.',
      icon: Building2,
      status: 'Active',
      link: '/company-intelligence',
      actionLabel: 'Research Employer',
      color: 'from-violet-500 to-indigo-600',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl shadow-slate-950/10"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold mb-3 border border-indigo-400/20">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              <span>{currentDateFormatted}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.fullName || 'Professional'}
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm mt-1.5 max-w-xl font-normal leading-relaxed">
              Don't just claim your skills. Prove them. Prepare for your career. Track your growth.
            </p>
          </div>

          <Link
            to="/career-progress"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-xs border border-white/10 text-xs text-white self-start md:self-auto transition-all"
          >
            <div>
              <p className="text-[10px] uppercase font-bold text-indigo-200">Career Readiness</p>
              <p className="text-lg font-black">{careerOverview?.careerReadinessScore || 0}%</p>
            </div>
            <ArrowRight className="w-4 h-4 text-indigo-300" />
          </Link>
        </motion.div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            title="Resumes Uploaded"
            value={loading ? '...' : stats.resumesUploaded}
            subtitle="Verified documents"
            icon={FileText}
            color="indigo"
          />
          <StatCard
            title="Verified Skills"
            value={careerOverview?.verifiedSkillsCount || 0}
            subtitle="Lab benchmarked"
            icon={ShieldCheck}
            color="violet"
          />
          <StatCard
            title="Interview Rating"
            value={
              careerOverview?.averageInterviewScore !== null && careerOverview?.averageInterviewScore !== undefined
                ? `${careerOverview.averageInterviewScore}%`
                : '—'
            }
            subtitle={`${careerOverview?.totalInterviewsCompleted || 0} mock sessions`}
            icon={Video}
            color="emerald"
          />
          <StatCard
            title="Curriculum Progress"
            value={
              careerOverview?.averageRoadmapProgress !== null && careerOverview?.averageRoadmapProgress !== undefined
                ? `${careerOverview.averageRoadmapProgress}%`
                : '—'
            }
            subtitle={`${careerOverview?.completedMilestonesCount || 0} milestones done`}
            icon={TrendingUp}
            color="amber"
          />
        </div>

        {/* Split Section: Resume Overview Card & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ResumeUploadCard
              latestResume={latestResume}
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

        {/* Career Intelligence System Features Grid */}
        <div>
          <div className="mb-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Career Intelligence Engine
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Integrated modules to audit, benchmark, and accelerate your career progression.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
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
