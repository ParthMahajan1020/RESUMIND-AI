import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Target,
  Award,
  Video,
  TrendingUp,
  FileSpreadsheet,
  Briefcase,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import FeatureCard from '../../components/dashboard/FeatureCard.jsx';
import ResumeUploadCard from '../../components/dashboard/ResumeUploadCard.jsx';
import RecentActivity from '../../components/dashboard/RecentActivity.jsx';
import resumeService from '../../services/resumeService.js';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    resumesUploaded: 0,
    resumeAnalyses: 0,
    jobMatches: 0,
    interviewSessions: 0,
  });
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(() => {
    Promise.allSettled([
      resumeService.getStats(),
      resumeService.getHistory(),
    ]).then(([statsData, historyData]) => {
      if (statsData.status === 'fulfilled' && statsData.value?.success) {
        setStats(statsData.value.stats);
      }
      if (historyData.status === 'fulfilled' && historyData.value?.success) {
        setResumes(historyData.value.resumes || []);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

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
      description: 'Analyze your resume against ATS algorithms and diagnose key structural and keyword gaps.',
      icon: FileText,
      status: 'Active',
      link: '/resume-analysis',
      actionLabel: 'Launch Workspace',
      color: 'from-blue-500 to-indigo-600',
    },
    {
      title: 'Job Match Intelligence',
      description: 'Compare your profile with live job descriptions to measure match percentage and skill deficits.',
      icon: Briefcase,
      status: 'Coming Soon',
      link: '/job-matcher',
      color: 'from-indigo-500 to-violet-600',
    },
    {
      title: 'Skill Verification Lab',
      description: 'Test your technical knowledge with adaptive benchmark quizzes and earn verified skill badges.',
      icon: Award,
      status: 'Coming Soon',
      link: '/skill-lab',
      color: 'from-violet-500 to-purple-600',
    },
    {
      title: 'AI Interview Room',
      description: 'Practice simulated behavioral and technical interviews with instant AI vocal and text feedback.',
      icon: Video,
      status: 'Coming Soon',
      link: '/interview',
      color: 'from-purple-500 to-pink-600',
    },
    {
      title: 'Career Roadmap',
      description: 'Discover high-demand target roles and generate a phased curriculum to reach your target compensation.',
      icon: TrendingUp,
      status: 'Coming Soon',
      link: '/career-roadmap',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Resume Studio',
      description: 'Create and tailor multiple role-specific resumes using clean, ATS-optimized layout templates.',
      icon: FileSpreadsheet,
      status: 'Coming Soon',
      link: '/resume-studio',
      color: 'from-amber-500 to-orange-600',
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
              Your career intelligence workspace is ready. Let's make your next move count.
            </p>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10 text-xs text-slate-200 self-start md:self-auto">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Workspace Active</span>
          </div>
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
            title="Resume Analyses"
            value={stats.resumeAnalyses}
            subtitle="Coming in Phase 2"
            badge="Phase 2"
            icon={Target}
            color="violet"
          />
          <StatCard
            title="Job Matches"
            value={stats.jobMatches}
            subtitle="Coming in Phase 3"
            badge="Phase 3"
            icon={Briefcase}
            color="emerald"
          />
          <StatCard
            title="Interview Sessions"
            value={stats.interviewSessions}
            subtitle="Coming in Phase 4"
            badge="Phase 4"
            icon={Video}
            color="amber"
          />
        </div>

        {/* Split Section: Resume Overview Card & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ResumeUploadCard
              latestResume={latestResume}
              count={resumes.length}
              onUploadSuccess={fetchDashboardData}
            />
          </div>

          <div>
            <RecentActivity resumes={resumes} />
          </div>
        </div>

        {/* Career Intelligence Modules Grid */}
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Career Intelligence Modules
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Explore your dedicated career acceleration tools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featureCards.map((card) => (
              <FeatureCard key={card.title} {...card} />
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
