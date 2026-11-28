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
    title: 'CORE',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, shortcut: '⌘1' },
      { name: 'Notifications', path: '/notifications', icon: Bell },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { name: 'Resume ATS', path: '/resume-analysis', icon: FileSearch, badge: 'ATS' },
      { name: 'Job Matcher', path: '/job-matcher', icon: Briefcase },
      { name: 'Skill Lab', path: '/skill-lab', icon: CheckCircle2, badge: 'Proof' },
      { name: 'Interview Room', path: '/interview', icon: Video },
      { name: 'Career Roadmap', path: '/career-roadmap', icon: TrendingUp },
      { name: 'Career Progress', path: '/career-progress', icon: Award },
    ],
  },
  {
    title: 'RECRUITER & PIPELINE',
    items: [
      { name: 'Recruiter Sim', path: '/recruiter-simulator', icon: UserCheck, badge: '6s' },
      { name: 'Job Discovery', path: '/jobs', icon: Compass },
      { name: 'Application AI', path: '/application-assistant', icon: Send },
      { name: 'Applications', path: '/applications', icon: Layers, badge: 'Funnel' },
      { name: 'Company Intel', path: '/company-intelligence', icon: Building2 },
    ],
  },
  {
    title: 'STUDIO & PROFILE',
    items: [
      { name: 'Resume Studio', path: '/resume-studio', icon: FileSpreadsheet },
      { name: 'User Profile', path: '/profile', icon: User },
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

export const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const location = useLocation();

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-3.5 bg-white/95 dark:bg-[#070b14]/95 border-r border-slate-200/80 dark:border-slate-800/80 select-none backdrop-blur-xl">
      <div className="flex-1 min-h-0 flex flex-col">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2.5 py-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-black tracking-tight text-slate-900 dark:text-white block leading-tight">
                RESUMIND
              </span>
              <span className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 tracking-wider uppercase block">
                Enterprise AI
              </span>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto space-y-4 pr-1 py-1">
          {navigationSections.map((section) => (
            <div key={section.title}>
              <h4 className="px-2.5 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">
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
                        className={`group relative flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold transition-all duration-150 ${
                          isActive
                            ? 'bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/60 dark:hover:bg-slate-900/60'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 inset-y-2 w-1 bg-indigo-600 dark:bg-indigo-400 rounded-r-full" />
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

                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.badge && (
                            <span
                              className={`px-1.5 py-0.2 text-[9px] font-black uppercase rounded-md tracking-wider ${
                                isActive
                                  ? 'bg-indigo-200/80 text-indigo-800 dark:bg-indigo-900/80 dark:text-indigo-200'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                          {item.shortcut && (
                            <span className="hidden xl:inline-block text-[9px] font-semibold text-slate-400 dark:text-slate-600">
                              {item.shortcut}
                            </span>
                          )}
                        </div>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Minimal Footer */}
      <div className="p-3 bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl mt-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
            Engine v5.2
          </span>
        </div>
        <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
          Ready
        </span>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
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
