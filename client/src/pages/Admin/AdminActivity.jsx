import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Activity,
  FileText,
  Sparkles,
  Briefcase,
  Shield,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout.jsx';
import adminService from '../../services/adminService.js';
import { AdminStatusBadge } from '../../components/admin/AdminPrimitives.jsx';

const CATEGORY_ICONS = {
  auth: Shield,
  resume: FileText,
  ai: Sparkles,
  jobs: Briefcase,
  career: Activity,
  application: ClipboardList
};

export const AdminActivity = () => {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [outcome, setOutcome] = useState('');
  const [page, setPage] = useState(1);

  const [selectedEvent, setSelectedEvent] = useState(null);

  const fetchActivity = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listActivity({
        page,
        limit: 25,
        search: search || undefined,
        category: category || undefined,
        outcome: outcome || undefined
      });
      setEvents(res.data.events || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.customMessage || 'Failed to load activity feed');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, outcome]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchActivity();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchActivity]);

  return (
    <AdminLayout
      title="User Activity Monitoring"
      subtitle="Privacy-safe chronological stream of platform events across all modules"
    >
      {error && (
        <div className="mb-4 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#0c1120] p-4 mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by user name, email, or event type..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs"
        >
          <option value="">All Categories</option>
          <option value="auth">Authentication</option>
          <option value="resume">Resume</option>
          <option value="ai">AI Features</option>
          <option value="career">Career & Skills</option>
          <option value="jobs">Jobs</option>
          <option value="application">Applications</option>
        </select>

        <select
          value={outcome}
          onChange={(e) => {
            setOutcome(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs"
        >
          <option value="">All Outcomes</option>
          <option value="success">Success</option>
          <option value="failure">Failure</option>
        </select>
      </div>

      {/* Chronological Timeline */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#0c1120] p-6">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No user activity events recorded yet.
          </div>
        ) : (
          <div className="relative pl-6 border-l border-slate-200 dark:border-slate-800 space-y-5">
            {events.map((ev, idx) => {
              const Icon = CATEGORY_ICONS[ev.category] || Activity;
              return (
                <motion.div
                  key={ev._id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.3) }}
                  onClick={() => setSelectedEvent(ev)}
                  className="relative group cursor-pointer rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30 hover:bg-slate-100/80 dark:hover:bg-slate-900/70 p-3.5 transition-colors"
                >
                  <span className="absolute -left-[33px] top-4 w-4 h-4 rounded-full bg-white dark:bg-[#0c1120] border-2 border-indigo-500 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white font-mono">
                          {ev.eventType}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {ev.user ? `${ev.user.fullName} (${ev.user.email})` : 'User'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <AdminStatusBadge status={ev.outcome || 'success'} />
                      <span className="text-[11px] text-slate-400">
                        {new Date(ev.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} events)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Event Detail Drawer */}
      <AnimatePresence>
        {selectedEvent && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedEvent(null)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-[#090d1a] border-l border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-5">
                <h3 className="text-sm font-semibold">Activity Event Detail</h3>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-4 text-xs">
                <div>
                  <p className="text-slate-400">Event Type</p>
                  <p className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {selectedEvent.eventType}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">User</p>
                  <p className="font-medium mt-0.5">
                    {selectedEvent.user?.fullName || 'N/A'} ({selectedEvent.user?.email || 'N/A'})
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Category & Resource</p>
                  <p className="mt-0.5">
                    {selectedEvent.category} · {selectedEvent.resourceType || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Timestamp</p>
                  <p className="mt-0.5">{new Date(selectedEvent.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-400 mb-1.5">Sanitized Metadata</p>
                  <pre className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] overflow-x-auto">
                    {JSON.stringify(selectedEvent.metadata || {}, null, 2)}
                  </pre>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminActivity;
