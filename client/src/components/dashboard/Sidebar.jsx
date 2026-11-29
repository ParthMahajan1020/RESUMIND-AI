import { NavLink, useLocation, Link } from 'react-router-dom';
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
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';

const navigationSections = [
  {
    title: 'CORE',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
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
      { name: 'Applications', path: '/applications', icon: Layers, badge: 'Kanban' },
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

export const Sidebar = ({
  isMobileOpen,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const location = useLocation();
  const { user } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const renderContent = (collapsedMode = false) => (
    <div
      className={`h-full flex flex-col justify-between bg-white/95 dark:bg-[#070b14]/95 border-r border-slate-200/80 dark:border-slate-800/80 select-none backdrop-blur-xl transition-all duration-200 ${
        collapsedMode ? 'w-20 p-2.5 items-center' : 'w-64 p-3.5'
      }`}
    >
      <div className="flex-1 min-h-0 flex flex-col w-full">
        {/* Brand Header */}
        <div
          className={`flex items-center mb-3 py-2 px-1 ${
            collapsedMode ? 'justify-center' : 'justify-between'
          }`}
        >
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 group focus:outline-hidden"
            onClick={onCloseMobile}
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/20 shrink-0 group-hover:scale-105 transition-transform duration-150">
              <Sparkles className="w-4 h-4" />
            </div>

            {!collapsedMode && (
              <div className="min-w-0">
                <span className="text-sm font-black tracking-tight text-slate-900 dark:text-white block leading-tight">
                  RESUMIND
                </span>
                <span className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 tracking-wider uppercase block">
                  Career AI
                </span>
              </div>
            )}
          </Link>

          {/* Desktop Collapse Toggle */}
          {onToggleCollapse && !onCloseMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsedMode ? 'Expand navigation' : 'Collapse navigation'}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              {collapsedMode ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}

          {/* Mobile Close Button */}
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

        {/* Section Separator */}
        <div className="h-px bg-slate-200/60 dark:bg-slate-800/60 mb-2.5" />

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto space-y-4 py-1 pr-0.5 custom-scrollbar">
          {navigationSections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!collapsedMode ? (
                <div className="flex items-center gap-2 px-2.5 mb-1.5">
                  <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    {section.title}
                  </span>
                  <span className="h-px bg-slate-100 dark:bg-slate-800/50 flex-1" />
                </div>
              ) : (
                <div className="h-px bg-slate-200/40 dark:bg-slate-800/40 mx-2 my-2" />
              )}

              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <li key={item.name} className="relative group">
                      <NavLink
                        to={item.path}
                        onClick={onCloseMobile}
                        className={`relative flex items-center rounded-xl text-xs font-bold transition-all duration-150 ${
                          collapsedMode
                            ? 'w-11 h-11 justify-center mx-auto'
                            : 'justify-between px-2.5 py-2'
                        } ${
                          isActive
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-900/60'
                        }`}
                      >
                        {isActive && (
                          <span
                            className={`absolute bg-indigo-600 dark:bg-indigo-400 ${
                              collapsedMode
                                ? 'left-0.5 inset-y-2.5 w-1 rounded-full'
                                : 'left-0 inset-y-2 w-1 rounded-r-full'
                            }`}
                          />
                        )}

                        <div
                          className={`flex items-center gap-2.5 min-w-0 ${
                            collapsedMode ? 'justify-center' : 'pl-1'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                              isActive
                                ? 'text-indigo-600 dark:text-indigo-400'
                                : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                            }`}
                          />
                          {!collapsedMode && (
                            <span className="truncate">{item.name}</span>
                          )}
                        </div>

                        {!collapsedMode && item.badge && (
                          <span
                            className={`px-1.5 py-0.5 text-[9px] font-black uppercase rounded-md tracking-wider shrink-0 ${
                              isActive
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/80 dark:text-indigo-200'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </NavLink>

                      {/* Tooltip for Collapsed Mode */}
                      {collapsedMode && (
                        <div className="hidden lg:group-hover:flex absolute left-full ml-3 top-1/2 -translate-y-1/2 z-50 pointer-events-none items-center">
                          <div className="px-2.5 py-1 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold shadow-xl whitespace-nowrap flex items-center gap-1.5">
                            <span>{item.name}</span>
                            {item.badge && (
                              <span className="text-[9px] px-1 py-0.2 rounded-sm bg-indigo-500 text-white font-black">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Section: User Profile & System Status */}
      <div className="w-full pt-2">
        {!collapsedMode ? (
          <div className="p-2.5 bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Link
                to="/profile"
                onClick={onCloseMobile}
                className="flex items-center gap-2.5 min-w-0 group flex-1"
              >
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.fullName}
                    className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-xs">
                    {getInitials(user?.fullName)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {user?.fullName || 'Candidate'}
                  </p>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 shrink-0" /> Verified Pro
                  </p>
                </div>
              </Link>

              <div className="flex items-center gap-0.5">
                <Link
                  to="/settings"
                  onClick={onCloseMobile}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                  title="Settings"
                >
                  <Settings className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Subtle System Status Beacon */}
            <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/60 dark:border-slate-800/60 text-[10px]">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  AI Online
                </span>
              </div>
              <span className="font-mono text-[9px] text-slate-400 font-semibold">
                v5.2
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Link
              to="/profile"
              onClick={onCloseMobile}
              className="relative group p-1"
              title={user?.fullName || 'Profile'}
            >
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user?.fullName}
                  className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/20"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                  {getInitials(user?.fullName)}
                </div>
              )}
              <span className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#070b14]" />
            </Link>

            <Link
              to="/settings"
              onClick={onCloseMobile}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderContent(isCollapsed)}
      </aside>

      {/* Mobile Drawer */}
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
              {renderContent(false)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
