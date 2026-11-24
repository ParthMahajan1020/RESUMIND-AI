import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  FileSearch,
  Briefcase,
  CheckCircle2,
  Video,
  TrendingUp,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import Button from '../components/ui/Button.jsx';

export const Landing = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: FileSearch,
      title: 'Resume Intelligence',
      desc: 'Deep multi-factor resume audits, scoring readability, action orientation, ATS compatibility, and hard skill distribution.',
    },
    {
      icon: Briefcase,
      title: 'Job Match Intelligence',
      desc: 'Precision relevance scoring against live job descriptions, revealing key requirement matches and critical keyword gaps.',
    },
    {
      icon: CheckCircle2,
      title: 'Skill Verification Lab',
      desc: 'Interactive, adaptive skill challenges that benchmark your real-world technical depth with verifiable credibility.',
    },
    {
      icon: Video,
      title: 'AI Interview Room',
      desc: 'Conversational interview simulations calibrated to specific roles, with instant feedback on clarity, structure, and impact.',
    },
    {
      icon: TrendingUp,
      title: 'Career Roadmap',
      desc: 'Dynamic, milestone-based career trajectories mapping what to learn next to qualify for target compensation tiers.',
    },
    {
      icon: FileSpreadsheet,
      title: 'Resume Studio',
      desc: 'Clean, role-tailored resume generation powered by intelligent bullet optimization and ATS-friendly typography.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 sm:px-12 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">RESUMIND AI</span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button variant="primary" size="sm" icon={ArrowRight}>
                Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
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
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 sm:pt-24 pb-20 px-6 sm:px-12">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[25rem] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-8 shadow-xs">
              <Zap className="w-3.5 h-3.5 text-indigo-600" />
              <span>Next-Generation Career Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-950 leading-[1.15] mb-6">
              Know Your Skills. <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-800">
                Prove Your Potential.
              </span>{' '}
              <br />
              Build Your Future.
            </h1>

            <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
              An AI-powered career intelligence platform that helps you analyze your resume, validate your skills, prepare for interviews, and build a smarter career path.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full" icon={ArrowRight}>
                  Get Started Free
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full">
                  Sign In
                </Button>
              </Link>
            </div>

            <div className="mt-12 flex items-center justify-center gap-6 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Secure HTTP-only Auth
              </span>
              <span>•</span>
              <span>No Credit Card Required</span>
              <span>•</span>
              <span>Built for Modern Job Markets</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Modules Overview Section */}
      <section className="py-20 px-6 sm:px-12 bg-white border-y border-slate-200/80 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              An Integrated Ecosystem for Career Advancement
            </h2>
            <p className="text-sm text-slate-500 mt-3 leading-relaxed">
              Six dedicated intelligence modules designed to transform how candidates position themselves, practice, and navigate their careers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:bg-white hover:border-slate-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-5 shadow-xs">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-2">{feature.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{feature.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-300 py-12 px-6 sm:px-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-base font-bold text-white tracking-tight">RESUMIND AI</span>
              <p className="text-xs text-slate-400 mt-0.5">
                Intelligent career diagnostics, skill verification, and roadmap engine.
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} RESUMIND AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
