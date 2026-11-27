import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  LayoutDashboard,
  FileSearch,
  Briefcase,
  CheckCircle2,
  Video,
  TrendingUp,
  FileSpreadsheet,
  Award,
  User,
  Settings,
  X,
  UserCheck,
  Compass,
  Send,
  Layers,
  Building2,
  Bell,
} from 'lucide-react';

const navigationSections = [
  {
    title: 'OVERVIEW',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Notifications', path: '/notifications', icon: Bell },
    ],
  },
  {
    title: 'CAREER INTELLIGENCE',
    items: [
      { name: 'Resume Analysis', path: '/resume-analysis', icon: FileSearch, badge: 'ATS' },
      { name: 'Job Matcher', path: '/job-matcher', icon: Briefcase },
      { name: 'Skill Verification', path: '/skill-lab', icon: CheckCircle2 },
      { name: 'AI Interview', path: '/interview', icon: Video },
      { name: 'Career Roadmap', path: '/career-roadmap', icon: TrendingUp },
      { name: 'Career Progress', path: '/career-progress', icon: Award },
    ],
  },
  {
    title: 'JOB & RECRUITER',
    items: [
      { name: 'AI Recruiter Simulator', path: '/recruiter-simulator', icon: UserCheck, badge: 'AI' },
      { name: 'Discover Jobs', path: '/jobs', icon: Compass },
      { name: 'Application Assistant', path: '/application-assistant', icon: Send },
      { name: 'My Applications', path: '/applications', icon: Layers },
      { name: 'Company Intelligence', path: '/company-intelligence', icon: Building2 },
    ],
  },
  {
    title: 'WORKSPACE',
    items: [
      { name: 'Resume Studio', path: '/resume-studio', icon: FileSpreadsheet },
    ],
  },
  {
    title: 'PREFERENCES',
    items: [
      { name: 'Profile', path: '/profile', icon: User },
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

export const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const location = useLocation();

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-3.5 bg-white dark:bg-[#0e1320] border-r border-slate-200/80 dark:border-slate-800/80 select-none transition-colors duration-150">
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2.5 py-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/25 ring-1 ring-white/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white block leading-tight">
                RESUMIND AI
              </span>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase block">
                SaaS Career Platform
              </span>
            </div>
          </div>

          {/* Close button on mobile */}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto space-y-5 pr-1 py-1">
          {navigationSections.map((section) => (
            <div key={section.title}>
              <h4 className="px-2.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                {section.title}
              </h4>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <li key={item.name}>
                      <NavLink
                        to={item.path}
                        onClick={onCloseMobile}
                        className={`group relative flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-indigo-50/90 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 inset-y-1.5 w-1 bg-indigo-600 dark:bg-indigo-400 rounded-r-full" />
                        )}

                        <div className="flex items-center gap-2.5 min-w-0 pl-1">
                          <Icon
                            className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                              isActive
                                ? 'text-indigo-600 dark:text-indigo-400'
                                : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                            }`}
                          />
                          <span className="truncate">{item.name}</span>
                        </div>

                        {item.badge && (
                          <span
                            className={`px-1.5 py-0.2 text-[9px] font-extrabold uppercase rounded-md tracking-wider ${
                              isActive
                                ? 'bg-indigo-200/80 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Sidebar Footer Info */}
      <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800/70 rounded-2xl mt-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            AI Engine Online
          </span>
          <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Gemini 2.5
          </span>
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
          Enterprise career intelligence active
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-out Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            {/* Drawer */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 left-0 w-64 shadow-2xl z-10"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
