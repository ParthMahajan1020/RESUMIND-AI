import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, FileSearch, MessagesSquare, Compass, ShieldCheck } from 'lucide-react';

export const AuthLayout = ({ children, title, subtitle }) => {
  const features = [
    {
      icon: FileSearch,
      title: 'Intelligent Resume Analysis',
      desc: 'Actionable ATS audits and skill scoring that benchmark you against target jobs.',
    },
    {
      icon: MessagesSquare,
      title: 'AI-Powered Interview Preparation',
      desc: 'Realistic domain-specific mock interviews with dynamic feedback and scoring.',
    },
    {
      icon: Compass,
      title: 'Personalized Career Roadmaps',
      desc: 'Step-by-step career progression tracks aligned with current market intelligence.',
    },
  ];

  return (
    <div className="min-h-screen w-full flex bg-slate-50 text-slate-900 overflow-x-hidden">
      {/* Left Column: Branding and Product Overview (Hidden on small screens) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white p-12 flex-col justify-between overflow-hidden">
        {/* Decorative subtle background aura */}
        <div className="absolute top-0 -left-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[30rem] h-[30rem] bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top: Brand Logo */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-indigo-200">
              RESUMIND AI
            </span>
          </Link>
        </div>

        {/* Center: Hero Message & Feature Cards */}
        <div className="relative z-10 max-w-lg my-auto py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-6">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Next-Gen Career Intelligence</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white mb-4 leading-tight">
              Your Career. <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-violet-300 to-white">
                Your Intelligence.
              </span>
            </h1>

            <p className="text-slate-300 text-base leading-relaxed mb-10 font-normal">
              Understand your strengths, identify your gaps, and prepare for the opportunities that matter.
            </p>
          </motion.div>

          <div className="space-y-4">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 * (idx + 1) }}
                  className="flex items-start gap-4 p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs hover:bg-white/8 transition-colors duration-200"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-400/20 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-indigo-300" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white tracking-wide">{feature.title}</h2>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{feature.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom: Subtle Footer */}
        <div className="relative z-10 text-xs text-slate-400 font-medium">
          &copy; {new Date().getFullYear()} RESUMIND AI. All rights reserved.
        </div>
      </div>

      {/* Right Column: Authentication Form Container */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="w-full max-w-md">
          {/* Mobile Brand Link (Shown only on small screens) */}
          <div className="lg:hidden mb-8 text-center">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/25">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900">RESUMIND AI</span>
            </Link>
          </div>

          {/* Form Header */}
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h2>
            {subtitle && <p className="text-sm text-slate-500 mt-2 font-normal leading-relaxed">{subtitle}</p>}
          </div>

          {/* Form Content Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xl shadow-slate-200/50"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
