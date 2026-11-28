import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';
import Button from '../components/ui/Button.jsx';
import Hero3DVisual from '../components/visual/Hero3DVisual.jsx';
import MetricRing from '../components/visual/MetricRing.jsx';
import CareerPathVisualizer from '../components/visual/CareerPathVisualizer.jsx';
import RecruiterHeatmapSimulator from '../components/visual/RecruiterHeatmapSimulator.jsx';

export const Landing = () => {
  const { isAuthenticated } = useAuth();
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const [activeTab, setActiveTab] = useState('RECRUITER'); // 'RECRUITER' | 'ATS' | 'INTERVIEW' | 'SKILLS'

  const metrics = [
    { value: '94%', label: 'Interview Pass Rate', diff: '+3.2x vs generic' },
    { value: '6-Sec', label: 'Screening Audit', diff: '0 Red Flags' },
    { value: '100%', label: 'Verified Proof', diff: 'Lab Benchmarked' },
    { value: '88+', label: 'Mean ATS Score', diff: 'Guaranteed Parse' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060913] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-indigo-500/25 selection:text-indigo-600 dark:selection:text-indigo-300 relative overflow-x-hidden">
      {/* Background Decorative Mesh & Grid */}
      <div className="fixed inset-0 bg-grid-pattern pointer-events-none opacity-60" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-b from-indigo-500/10 via-violet-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Modern Floating Header */}
      <nav className="sticky top-0 z-50 px-4 sm:px-8 py-3 w-full max-w-7xl mx-auto flex items-center justify-between">
        <div className="w-full glass-panel-elevated rounded-2xl px-4 py-2.5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-black tracking-tight text-slate-900 dark:text-white">
              RESUMIND AI
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              SaaS 2.0
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button variant="primary" size="sm" icon={ArrowRight}>
                  Open Workspace
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:inline-block">
                  <Button variant="outline" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" icon={ArrowRight}>
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section with Interactive 3D */}
      <section className="relative pt-8 sm:pt-16 pb-16 px-4 sm:px-8 max-w-7xl mx-auto w-full z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Hero Typography (Zero Fluff, Max Visual Impact) */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span>Autonomous Career Engine</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500 font-semibold">Gemini 2.5 Active</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08] text-slate-900 dark:text-white">
              Prove your skills. <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-600 dark:from-indigo-400 dark:via-violet-400 dark:to-indigo-300">
                Land top tech offers.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Eliminate rejection blind spots with automated ATS audits, 6-second recruiter scans, verified competency benchmarks, and Bar-Raiser mock interview rooms.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full shadow-xl shadow-indigo-600/25" icon={ArrowRight}>
                  Launch Career Workspace
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full">
                  Sign In
                </Button>
              </Link>
            </div>

            {/* Quick Proof Metrics Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 text-left">
              {metrics.map((m) => (
                <div key={m.label} className="p-3 rounded-2xl glass-panel">
                  <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white block">
                    {m.value}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                    {m.label}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 block mt-0.5">
                    {m.diff}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Interactive 3D Career Node Object */}
          <div className="lg:col-span-5 h-[360px] sm:h-[420px] relative glass-panel-elevated rounded-3xl p-2 overflow-hidden flex items-center justify-center">
            <Hero3DVisual isDark={isDark} />
            <div className="absolute bottom-4 inset-x-4 flex items-center justify-between pointer-events-none px-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Interactive 3D Career Core
              </span>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                Drag to Rotate
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Connected Visual Pipeline Section */}
      <section className="py-12 px-4 sm:px-8 max-w-7xl mx-auto w-full z-10 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            End-To-End Autonomous Pipeline
          </span>
          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">
            5 Verified Stages
          </span>
        </div>
        <CareerPathVisualizer
          hasResume={true}
          verifiedSkillsCount={8}
          interviewRating={92}
          hasRecruiterScreen={true}
          applicationCount={4}
        />
      </section>

      {/* Live Interactive Product Demonstrator */}
      <section className="py-12 px-4 sm:px-8 max-w-7xl mx-auto w-full z-10 space-y-6">
        <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                Visual Intelligence Lab
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Inspect AI Diagnostic Results
              </h2>
            </div>

            {/* Interactive Switcher */}
            <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-bold">
              {['RECRUITER', 'ATS', 'INTERVIEW'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveTab(t)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    activeTab === t
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Active Visual Component */}
          {activeTab === 'RECRUITER' && (
            <RecruiterHeatmapSimulator score={92} verdict="STRONG_SHORTLIST" />
          )}

          {activeTab === 'ATS' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center p-6 rounded-2xl glass-panel">
              <MetricRing score={88} size={140} label="ATS Parse Rate" color="emerald" />
              <div className="md:col-span-2 space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  ATS Verified Compatibility
                </span>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Standard headings, quantitative impact metrics, and zero nested columns detected.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['Distributed Systems', 'React 19', 'PostgreSQL', 'Docker', 'REST / GraphQL'].map((kw) => (
                    <span
                      key={kw}
                      className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                    >
                      ✓ {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'INTERVIEW' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center p-6 rounded-2xl glass-panel">
              <MetricRing score={94} size={140} label="Bar-Raiser Score" color="indigo" />
              <div className="md:col-span-2 space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Staff Engineer Evaluation
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                  “Clear trade-off analysis between cache invalidation strategies and event-driven architectures. STAR structure followed seamlessly.”
                </p>
                <div className="flex items-center gap-3 pt-2 text-[11px] font-bold text-slate-500">
                  <span>Clarity: 95%</span>
                  <span>•</span>
                  <span>Impact: 92%</span>
                  <span>•</span>
                  <span>System Design: 96%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-16 px-4 sm:px-8 max-w-7xl mx-auto w-full z-10">
        <div className="glass-panel-elevated rounded-3xl p-8 sm:p-12 text-center space-y-5">
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            Immediate Access
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Elevate your engineering career today.
          </h2>
          <div className="pt-2">
            <Link to="/register">
              <Button variant="primary" size="lg" className="shadow-xl shadow-indigo-600/30" icon={ArrowRight}>
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Minimalist Footer */}
      <footer className="mt-auto py-8 px-6 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-7xl mx-auto w-full">
        <span className="font-bold text-slate-700 dark:text-slate-300">
          RESUMIND AI © {new Date().getFullYear()}
        </span>
        <div className="flex items-center gap-4">
          <Link to="/login" className="hover:underline">Sign In</Link>
          <Link to="/register" className="hover:underline">Create Account</Link>
          <span>Privacy</span>
          <span>Security</span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
