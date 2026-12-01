import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Activity,
  Cpu,
  BarChart3,
  HeartPulse,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Monitor,
  LogOut,
  Terminal,
  ChevronRight as BreadcrumbArrow
} from 'lucide-react';
import { useAdminAuth, useAdminTheme } from '../context/adminContexts.js';
import { AdminRoleBadge } from '../components/admin/AdminPrimitives.jsx';

const NAV_ITEMS = [
  { label: 'Overview', path: '/admin', icon: LayoutDashboard, permission: 'dashboard:view' },
  { label: 'Users', path: '/admin/users', icon: Users, permission: 'users:view' },
  { label: 'Activity', path: '/admin/activity', icon: Activity, permission: 'activity:view' },
  { label: 'AI Analytics', path: '/admin/ai-usage', icon: Cpu, permission: 'ai_usage:view' },
  { label: 'Platform Analytics', path: '/admin/analytics', icon: BarChart3, permission: 'analytics:view' },
  { label: 'System Health', path: '/admin/system-health', icon: HeartPulse, permission: 'system:view' },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: ShieldCheck, permission: 'audit_logs:view' },
  { label: 'Settings', path: '/admin/settings', icon: Settings, permission: 'settings:view' }
];

const SidebarContent = ({
  mobile = false,
  isCollapsed,
  onToggleCollapse,
  onCloseMobile,
  visibleNav,
  currentPath,
  admin,
  initials
}) => (
  <div className="flex flex-col h-full">
    {/* Brand */}
    <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80">
      <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm shrink-0">
          <Terminal className="w-4 h-4" />
        </div>
        {(!isCollapsed || mobile) && (
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wider text-slate-900 dark:text-white truncate">
              RESUMIND AI
            </p>
            <p className="text-[10px] font-mono uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Admin Control
            </p>
          </div>
        )}
      </Link>
      {mobile ? (
        <button
          type="button"
          onClick={onCloseMobile}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      )}
    </div>

    {/* Navigation */}
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {visibleNav.map((item) => {
        const Icon = item.icon;
        const active =
          item.path === '/admin'
            ? currentPath === '/admin'
            : currentPath.startsWith(item.path);

        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => mobile && onCloseMobile()}
            title={isCollapsed && !mobile ? item.label : undefined}
            className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
              active
                ? 'text-indigo-700 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
            }`}
          >
            {active && (
              <motion.div
                layoutId="admin-nav-active"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/25"
              />
            )}
            <Icon className="relative z-10 w-4 h-4 shrink-0" />
            {(!isCollapsed || mobile) && (
              <span className="relative z-10 truncate">{item.label}</span>
            )}
          </Link>
        );
      })}
    </nav>

    {/* Admin Identity Footer */}
    <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80">
      <div
        className={`flex items-center gap-2.5 p-2 rounded-xl bg-slate-100/70 dark:bg-slate-900/70 ${
          isCollapsed && !mobile ? 'justify-center' : ''
        }`}
      >
        <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
          {initials}
        </div>
        {(!isCollapsed || mobile) && (
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
              {admin?.fullName}
            </p>
            <div className="mt-0.5">
              <AdminRoleBadge role={admin?.role} />
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

export const AdminLayout = ({ title, subtitle, actions, children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, hasPermission, logout } = useAdminAuth();
  const { theme, setTheme } = useAdminTheme();

  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('resumind_admin_sidebar_collapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('resumind_admin_sidebar_collapsed', String(next));
      return next;
    });
  };

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (hasPermission('users:view')) {
      navigate(`/admin/users?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate(`/admin/analytics`);
    }
    setSearchQuery('');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const initials = (admin?.fullName || 'AD')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060913] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 border-r border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#090d1a] transition-all duration-200 ${
          isCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <SidebarContent
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
          visibleNav={visibleNav}
          currentPath={location.pathname}
          admin={admin}
          initials={initials}
        />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#090d1a] border-r border-slate-200 dark:border-slate-800 lg:hidden"
            >
              <SidebarContent
                mobile
                isCollapsed={false}
                onCloseMobile={() => setMobileOpen(false)}
                visibleNav={visibleNav}
                currentPath={location.pathname}
                admin={admin}
                initials={initials}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          isCollapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
        }`}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#060913]/85 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                <span>Admin</span>
                <BreadcrumbArrow className="w-3 h-3" />
                <span className="text-slate-600 dark:text-slate-300 font-medium truncate">
                  {title}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search */}
            <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="w-48 lg:w-60 pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/70 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </form>

            {/* Independent Admin Theme Switcher */}
            <div className="inline-flex items-center p-0.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/80">
              {[
                { key: 'light', icon: Sun, label: 'Light' },
                { key: 'dark', icon: Moon, label: 'Dark' },
                { key: 'system', icon: Monitor, label: 'System' }
              ].map((item) => {
                const ThemeIcon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTheme(item.key)}
                    title={`Admin Theme: ${item.label}`}
                    className={`p-1.5 rounded-lg transition-colors ${
                      theme === item.key
                        ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <ThemeIcon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((p) => !p)}
                className="flex items-center gap-2 p-1 pr-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center">
                  {initials}
                </div>
                <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[100px] truncate">
                  {admin?.fullName}
                </span>
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1120] shadow-xl p-2 z-50"
                  >
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {admin?.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{admin?.email}</p>
                      <div className="mt-1.5">
                        <AdminRoleBadge role={admin?.role} />
                      </div>
                    </div>
                    <Link
                      to="/admin/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 mt-1 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Admin Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Sub-Header Bar */}
        {(subtitle || actions) && (
          <div className="px-4 sm:px-6 lg:px-8 pt-5 pb-1 max-w-[1440px] w-full mx-auto flex flex-wrap items-center justify-between gap-3">
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
            )}
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        )}

        {/* Main View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
