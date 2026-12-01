import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Server,
  Database,
  Cpu,
  Mail,
  HardDrive,
  RefreshCw,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import AdminLayout from '../../layouts/AdminLayout.jsx';
import adminService from '../../services/adminService.js';
import { useAdminTheme } from '../../context/adminContexts.js';
import {
  AdminChartCard,
  AdminChartTooltip,
  AdminStatusBadge,
  AdminDateRangeSelector
} from '../../components/admin/AdminPrimitives.jsx';

export const AdminSystemHealth = () => {
  const { resolvedTheme } = useAdminTheme();
  const isDark = resolvedTheme === 'dark';

  const [range, setRange] = useState('7d');
  const [health, setHealth] = useState(null);
  const [metrics, setMetrics] = useState({ summary: {}, series: [] });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [hRes, mRes, eRes] = await Promise.all([
        adminService.getSystemHealth(),
        adminService.getSystemMetrics({ range }),
        adminService.getSystemEvents({ limit: 25 })
      ]);
      setHealth(hRes.data);
      setMetrics(mRes.data);
      setEvents(eRes.data.events || []);
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchAll]);

  const gridStroke = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const axisTick = { fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' };

  const services = health?.services || {};

  const serviceCards = [
    {
      name: 'Backend API',
      icon: Server,
      status: services.api?.status || 'unknown',
      detail: services.api
        ? `Uptime: ${services.api.uptimeSeconds}s · RSS: ${services.api.memoryRssMb} MB`
        : 'Checking...'
    },
    {
      name: 'MongoDB Atlas',
      icon: Database,
      status: services.mongodb?.status || 'unknown',
      detail:
        services.mongodb?.latencyMs !== null && services.mongodb?.latencyMs !== undefined
          ? `Ping latency: ${services.mongodb.latencyMs} ms`
          : services.mongodb?.message || 'Checking...'
    },
    {
      name: 'Gemini AI Provider',
      icon: Cpu,
      status: services.gemini?.status || 'unknown',
      detail: services.gemini?.message || 'Checking...'
    },
    {
      name: 'Brevo Transactional Email',
      icon: Mail,
      status: services.brevo?.status || 'unknown',
      detail: services.brevo?.message || 'Checking...'
    },
    {
      name: 'Upload Storage',
      icon: HardDrive,
      status: services.storage?.status || 'unknown',
      detail: services.storage
        ? `${services.storage.localFileCount || 0} files (${services.storage.localSizeMb || 0} MB)`
        : 'Checking...'
    }
  ];

  return (
    <AdminLayout
      title="System Health Monitoring"
      subtitle="Live infrastructure pings, latency telemetry, and sanitized operational events"
      actions={
        <div className="flex items-center gap-2">
          <AdminDateRangeSelector range={range} onRangeChange={setRange} />
          <button
            type="button"
            onClick={fetchAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1120] text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-900"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Live Service Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {serviceCards.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.name}
                className="rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#0c1120] p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <AdminStatusBadge status={svc.status} />
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{svc.name}</p>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{svc.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AdminChartCard
            title="AI & Service Response Latency"
            subtitle="Average recorded latency (ms)"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.series || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                  <YAxis tick={axisTick} tickLine={false} axisLine={false} />
                  <Tooltip content={<AdminChartTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="avgLatencyMs"
                    name="Avg Latency (ms)"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </AdminChartCard>

          <AdminChartCard
            title="System Error & Warning Events"
            subtitle={`Upload failures: ${metrics.summary?.uploadFailures || 0} · DB failures: ${metrics.summary?.dbFailures || 0}`}
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.series || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                  <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<AdminChartTooltip />} />
                  <Bar dataKey="systemErrors" name="Errors" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="systemWarnings" name="Warnings" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </AdminChartCard>
        </div>

        {/* Recent System Events Table */}
        <AdminChartCard title="Recent System Events" subtitle="Click any event for sanitized metadata">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 uppercase">
                  <th className="py-2.5 px-3">Service</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Event Type</th>
                  <th className="py-2.5 px-3">Message</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {events.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No system events recorded. All monitored pipelines nominal.
                    </td>
                  </tr>
                ) : (
                  events.map((ev) => (
                    <tr
                      key={ev._id}
                      onClick={() => setSelectedEvent(ev)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-900/50 cursor-pointer"
                    >
                      <td className="py-2.5 px-3 font-mono uppercase">{ev.service}</td>
                      <td className="py-2.5 px-3">
                        <AdminStatusBadge status={ev.severity} />
                      </td>
                      <td className="py-2.5 px-3 font-mono">{ev.eventType}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 max-w-md truncate">
                        {ev.message}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">
                        {new Date(ev.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </AdminChartCard>
      </div>

      {/* Error Detail Drawer */}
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
              className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-[#090d1a] border-l border-slate-200 dark:border-slate-800 p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
                <h3 className="text-sm font-semibold">System Event Detail</h3>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <p>
                  <span className="text-slate-400">Service:</span>{' '}
                  <span className="font-mono uppercase">{selectedEvent.service}</span>
                </p>
                <p>
                  <span className="text-slate-400">Event Type:</span>{' '}
                  <span className="font-mono">{selectedEvent.eventType}</span>
                </p>
                <div>
                  <p className="text-slate-400 mb-1">Sanitized Message</p>
                  <p className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {selectedEvent.message}
                  </p>
                </div>
                <pre className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-[11px] overflow-x-auto">
                  {JSON.stringify(selectedEvent.metadata || {}, null, 2)}
                </pre>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminSystemHealth;
