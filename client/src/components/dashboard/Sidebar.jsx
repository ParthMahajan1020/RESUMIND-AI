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
} from 'lucide-react';

const navigationSections = [
  {
    title: 'OVERVIEW',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'CAREER INTELLIGENCE',
    items: [
      { name: 'Resume Analysis', path: '/resume-analysis', icon: FileSearch, badge: 'Active' },
      { name: 'Job Matcher', path: '/job-matcher', icon: Briefcase },
      { name: 'Skill Verification', path: '/skill-lab', icon: CheckCircle2 },
      { name: 'AI Interview', path: '/interview', icon: Video },
      { name: 'Career Roadmap', path: '/career-roadmap', icon: TrendingUp },
      { name: 'Career Progress', path: '/career-progress', icon: Award },
    ],
  },
  {
    title: 'JOB & RECRUITER INTELLIGENCE',
    items: [
      { name: 'AI Recruiter Simulator', path: '/recruiter-simulator', icon: UserCheck, badge: 'New' },
      { name: 'Discover Jobs', path: '/jobs', icon: Compass },
      { name: 'Application Assistant', path: '/application-assistant', icon: Send },
      { name: 'My Applications', path: '/applications', icon: Layers },
      { name: 'Company Intelligence', path: '/company-intelligence', icon: Building2 },
    ],
  },
  {
    title: 'TOOLS',
    items: [
      { name: 'Resume Studio', path: '/resume-studio', icon: FileSpreadsheet },
    ],
  },
  {
    title: 'ACCOUNT',
    items: [
      { name: 'Profile', path: '/profile', icon: User },
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

export const Sidebar = ({ isMobileOpen, onCloseMobile }) => {
  const location = useLocation();

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 bg-white border-r border-slate-200 select-none">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-3 py-2.5 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-slate-900 block leading-tight">
                RESUMIND AI
              </span>
              <span className="text-[10px] font-semibold text-indigo-600 tracking-wider uppercase block">
                Career Engine
              </span>
            </div>
          </div>

          {/* Close button on mobile */}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav className="space-y-6 overflow-y-auto max-h-[calc(100vh-160px)] pr-1">
          {navigationSections.map((section) => (
            <div key={section.title}>
              <h4 className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                {section.title}
              </h4>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <li key={item.name}>
                      <NavLink
                        to={item.path}
                        onClick={onCloseMobile}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-indigo-600' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate">{item.name}</span>
                        </div>

                        {item.badge && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-md bg-indigo-100 text-indigo-700">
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
      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl mt-4">
        <p className="text-[11px] font-bold text-slate-800">Phase 1C Workspace</p>
        <p className="text-[10px] text-slate-500 mt-0.5">Resume Intelligence & Dashboard Foundation</p>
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
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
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
