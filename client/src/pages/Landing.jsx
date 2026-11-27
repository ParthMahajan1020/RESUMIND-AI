import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  FileSearch,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
  UserCheck,
  Layers,
  Award,
  Sun,
  Moon,
  Flame,
  Check,
  X as CloseIcon,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';
import Button from '../components/ui/Button.jsx';

export const Landing = () => {
  const { isAuthenticated } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('RECRUITER'); // 'ATS' | 'RECRUITER' | 'INTERVIEW' | 'SKILLS'

  const workflowSteps = [
    {
      num: '01',
      title: 'ATS Resume Audit',
      desc: 'Instant 60-metric diagnostic covering readability, impact verbs, and keyword density.',
      icon: FileSearch,
    },
    {
      num: '02',
      title: 'Skill Benchmark Lab',
      desc: 'Prove your claimed competencies with adaptive, timed technical benchmark challenges.',
      icon: Award,
    },
    {
      num: '03',
      title: 'Recruiter Simulation',
      desc: 'Experience realistic 6-second recruiter scans and eliminate resume red flags before applying.',
      icon: UserCheck,
    },
    {
      num: '04',
      title: 'Job Match & Pipeline',
      desc: 'Discover verified tech openings, draft targeted cover pitches, and track your funnel.',
      icon: Layers,
    },
  ];

  const showcasePreviews = {
    RECRUITER: {
      badge: 'AI Recruiter Simulator',
      title: '6-Second Recruiter Decision: Shortlist (92%)',
      verdict: 'STRONG SHORTLIST',
      stats: [
        { label: 'Screening Score', value: '92%' },
        { label: 'Role Fit', value: 'Senior Full Stack' },
        { label: 'Readiness Flag', value: '0 Critical Gaps' },
      ],
      quote:
        '“High-impact bullet metrics with explicit distributed systems architecture. Strong leadership evidence. Approved for hiring manager screen.”',
    },
    ATS: {
      badge: 'Resume Intelligence',
      title: 'Applicant Tracking System Compatibility: 88/100',
      verdict: 'HIGH PARSE RATE',
      stats: [
        { label: 'ATS Score', value: '88%' },
        { label: 'Keywords Matched', value: '28 / 32' },
        { label: 'Impact Density', value: 'High' },
      ],
      quote:
        '“Excellent standard section headers with cleanly formatted chronological experience. Quantitative business metrics detected across all roles.”',
    },
    INTERVIEW: {
      badge: 'AI Interview Room',
      title: 'Bar Raiser Mock Session: Staff Engineer',
      verdict: 'READY FOR ONSITE',
      stats: [
        { label: 'Communication', value: '94%' },
        { label: 'System Design', value: '89%' },
        { label: 'STAR Structure', value: 'Solid' },
      ],
      quote:
        '“Structured trade-off analysis on eventual consistency vs ACID transactions. Concise situation setup and clear metric-driven outcome.”',
    },
    SKILLS: {
      badge: 'Skill Verification Lab',
      title: 'Adaptive Technical Benchmark: React & Node.js',
      verdict: 'TOP 5% CERTIFIED',
      stats: [
        { label: 'Score', value: '96%' },
        { label: 'Verification Badge', value: 'Mastery' },
        { label: 'Percentile', value: '95th' },
      ],
      quote:
        '“Demonstrated deep understanding of event loop mechanics, concurrency primitives, memoization pitfalls, and architectural scale.”',
    },
  };

  const preview = showcasePreviews[activeTab];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-indigo-500/20 selection:text-indigo-600 dark:selection:text-indigo-400 transition-colors duration-150">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-6 sm:px-12 py-3.5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white block leading-tight">
              RESUMIND AI
            </span>
            <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
              Career SaaS Engine
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {/* Theme Quick Toggle */}
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button variant="primary" size="sm" icon={ArrowRight}>
                Open Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden sm:inline-block">
                <Button variant="outline" size="sm" className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm" icon={ArrowRight}>
                  Get Started Free
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 sm:pt-24 pb-16 px-6 sm:px-12">
        {/* Glow backdrop */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[48rem] h-[28rem] bg-indigo-500/10 dark:bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Full-Stack AI Career Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Your Career. <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-800 dark:from-indigo-400 dark:via-violet-400 dark:to-indigo-300">
                Powered by AI Intelligence.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
              Stop guessing why you get rejected. Audit ATS compatibility, verify claimed tech skills, simulate recruiter screening, and practice multi-turn mock interviews.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto pt-2">
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full shadow-lg shadow-indigo-600/25" icon={ArrowRight}>
                  Launch Your Career Engine
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">
                  Sign In to Workspace
                </Button>
              </Link>
            </div>

            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Enterprise JWT & HTTP-Only
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-500" /> Powered by Gemini AI
              </span>
              <span>•</span>
              <span>No Credit Card Required</span>
            </div>
          </motion.div>
        </div>

        {/* Interactive Product Showcase Preview */}
        <div className="max-w-4xl mx-auto mt-14 relative z-10">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6">
            {/* Tab Switcher */}
            <div className="flex items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 max-w-xl mx-auto overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('RECRUITER')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'RECRUITER'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Recruiter Simulator
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ATS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'ATS'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                ATS Audit
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('INTERVIEW')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'INTERVIEW'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Bar-Raiser Interview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('SKILLS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'SKILLS'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Skill Lab
              </button>
            </div>

            {/* Simulated Live Interface Card */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block">
                    {preview.badge}
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {preview.title}
                  </h3>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 self-start sm:self-auto">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {preview.verdict}
                </span>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-3">
                {preview.stats.map((s) => (
                  <div
                    key={s.label}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center"
                  >
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      {s.label}
                    </span>
                    <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5 block">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Recruiter / AI Feedback Quote */}
              <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
                {preview.quote}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Workflow Diagram Pipeline Section */}
      <section className="py-20 px-6 sm:px-12 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800 relative transition-colors duration-150">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
              End-to-End Methodology
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              The 4-Step Career Progression Pipeline
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Every tool is interconnected to turn raw resume drafts into verified, high-converting job applications.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between space-y-4 hover:border-indigo-300 dark:hover:border-indigo-800 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-black text-slate-300 dark:text-slate-700">
                      {step.num}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparison: Traditional vs RESUMIND AI */}
      <section className="py-20 px-6 sm:px-12 bg-slate-50 dark:bg-[#0b0f19] relative transition-colors duration-150">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
              The Unfair Advantage
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Why Blind Applying Fails
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Compare conventional spray-and-pray job hunting with intelligent verification.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Traditional Card */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4">
              <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider block">
                The Traditional Route
              </span>
              <ul className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-2.5">
                  <CloseIcon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>Unfiltered resumes rejected silently by automated ATS parsers</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CloseIcon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>Generic bullet points with no quantitative business metrics</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CloseIcon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>Unverified claims questioned and doubted by technical interviewers</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CloseIcon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>Zero practice with multi-turn Bar Raiser interview rounds</span>
                </li>
              </ul>
            </div>

            {/* RESUMIND AI Card */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-950/40 dark:to-violet-950/30 border border-indigo-200 dark:border-indigo-800 space-y-4 shadow-lg shadow-indigo-500/5">
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider block flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> With RESUMIND AI
              </span>
              <ul className="space-y-3 text-xs text-slate-800 dark:text-slate-200 font-semibold">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>60-metric ATS audit guarantees clean parsing & high index ranking</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>Pre-screened against 6-second recruiter attention span red flags</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>Verified competency badges benchmark proof-of-work credibility</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>Interactive mock interview room with real-time STAR framework coaching</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* High-Impact CTA */}
      <section className="py-20 px-6 sm:px-12 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white relative">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
            Stop Guessing. Start Dominating Your Next Interview.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed font-normal">
            Join thousands of modern tech candidates who use RESUMIND AI to audit, benchmark, and land their target roles.
          </p>
          <div className="pt-2">
            <Link to="/register">
              <Button variant="primary" size="lg" className="shadow-xl shadow-indigo-500/25" icon={ArrowRight}>
                Get Started Free — No Credit Card
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-950 text-slate-400 py-10 px-6 sm:px-12 border-t border-slate-800 text-xs">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-white tracking-tight">RESUMIND AI SaaS Platform</span>
          </div>

          <p>© {new Date().getFullYear()} RESUMIND AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
