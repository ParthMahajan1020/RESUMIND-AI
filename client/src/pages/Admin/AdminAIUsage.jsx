import { useEffect, useState, useCallback } from 'react';
import {
  Cpu,
  CheckCircle2,
  XCircle,
  Gauge,
  Coins,
  Clock,
  AlertTriangle,
  Users
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import AdminLayout from '../../layouts/AdminLayout.jsx';
import adminService from '../../services/adminService.js';
import { useAdminTheme } from '../../context/adminContexts.js';
import {
  AdminKpiCard,
  AdminChartCard,
  AdminChartTooltip,
  AdminDateRangeSelector,
  AdminSkeletonGrid
} from '../../components/admin/AdminPrimitives.jsx';

export const AdminAIUsage = () => {
  const { resolvedTheme } = useAdminTheme();
  const isDark = resolvedTheme === 'dark';

  const [range, setRange] = useState('30d');
  const [customDates, setCustomDates] = useState({ startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState([]);
  const [byFeature, setByFeature] = useState([]);
  const [byUser, setByUser] = useState([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params =
        range === 'custom' && customDates.startDate && customDates.endDate
          ? { range, ...customDates }
          : { range };

      const [ovRes, trRes, bfRes, buRes] = await Promise.all([
        adminService.getAIUsageOverview(params),
        adminService.getAIUsageTrends(params),
        adminService.getAIUsageByFeature(params),
        adminService.getAIUsageByUser(params)
      ]);

      setOverview(ovRes.data.overview);
      setTrends(trRes.data.series || []);
      setByFeature(bfRes.data.features || []);
      setByUser(buRes.data.users || []);
    } catch (err) {
      setError(err.customMessage || 'Failed to load AI usage metrics');
    } finally {
      setLoading(false);
    }
  }, [range, customDates]);

  useEffect(() => {
    if (range === 'custom' && (!customDates.startDate || !customDates.endDate)) return;
    const timer = setTimeout(() => {
      fetchAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchAll, range, customDates]);

  const gridStroke = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const axisTick = { fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' };

  const statusPie = overview
    ? [
        { name: 'Successful', value: overview.successfulRequests },
        { name: 'Failed', value: Math.max(0, overview.failedRequests - overview.rateLimitedRequests) },
        { name: 'Rate Limited', value: overview.rateLimitedRequests }
      ].filter((d) => d.value > 0)
    : [];

  return (
    <AdminLayout
      title="AI Usage & Cost Intelligence"
      subtitle="Live Gemini API telemetry, latency, token accounting, and configurable cost estimates"
      actions={
        <AdminDateRangeSelector
          range={range}
          onRangeChange={setRange}
          startDate={customDates.startDate}
          endDate={customDates.endDate}
          onCustomDateChange={(key, val) =>
            setCustomDates((prev) => ({ ...prev, [key]: val }))
          }
        />
      }
    >
      {error && (
        <div className="mb-5 p-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {loading && !overview ? (
        <AdminSkeletonGrid count={8} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AdminKpiCard
              title="Total AI Requests"
              value={overview?.totalRequests}
              icon={Cpu}
              accent="indigo"
            />
            <AdminKpiCard
              title="Successful Requests"
              value={overview?.successfulRequests}
              icon={CheckCircle2}
              accent="emerald"
            />
            <AdminKpiCard
              title="Failed / Rate-Limited"
              value={overview?.failedRequests}
              icon={XCircle}
              accent="rose"
            />
            <AdminKpiCard
              title="Avg Response Time"
              value={overview?.avgResponseTimeMs}
              suffix=" ms"
              unavailableLabel="No requests"
              icon={Clock}
              accent="sky"
            />
            <AdminKpiCard
              title="Error Rate"
              value={overview?.errorRate}
              suffix="%"
              decimals={2}
              icon={AlertTriangle}
              accent="amber"
            />
            <AdminKpiCard
              title="Requests / Active AI User"
              value={overview?.requestsPerUser}
              decimals={2}
              icon={Users}
              accent="violet"
            />
            <AdminKpiCard
              title="Measured Tokens"
              value={overview?.tokensAvailable ? overview.totalTokens : null}
              unavailableLabel="Unavailable from provider"
              icon={Gauge}
              accent="indigo"
            />
            <AdminKpiCard
              title="Estimated Cost (USD)"
              value={overview?.costAvailable ? overview.estimatedCostUsd : null}
              prefix="$"
              decimals={4}
              unavailableLabel="Unavailable (no tokens)"
              icon={Coins}
              accent="emerald"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AdminChartCard
              title="AI Requests Over Time"
              subtitle="Successful vs failed Gemini invocations"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="successfulRequests"
                      name="Success"
                      stackId="1"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.25}
                    />
                    <Area
                      type="monotone"
                      dataKey="failedRequests"
                      name="Failed"
                      stackId="1"
                      stroke="#f43f5e"
                      fill="#f43f5e"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>

            <AdminChartCard
              title="AI Response Time Trends"
              subtitle="Average Gemini API latency (ms)"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="avgResponseTimeMs"
                      name="Avg Latency (ms)"
                      stroke="#06b6d4"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <AdminChartCard
              title="Usage by Feature"
              subtitle="Requests across RESUMIND AI modules"
              className="lg:col-span-2"
            >
              <div className="h-72 w-full">
                {byFeature.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No AI feature usage recorded in this period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byFeature}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                      <XAxis dataKey="feature" tick={axisTick} tickLine={false} axisLine={false} />
                      <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip content={<AdminChartTooltip />} />
                      <Bar dataKey="successfulRequests" name="Success" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="failedRequests" name="Failed" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </AdminChartCard>

            <AdminChartCard
              title="Success vs Failure Distribution"
              subtitle="Request outcome breakdown"
            >
              <div className="h-72 w-full">
                {statusPie.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No AI requests recorded
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusPie}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={82}
                        paddingAngle={4}
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#f43f5e" />
                        <Cell fill="#f59e0b" />
                      </Pie>
                      <Tooltip content={<AdminChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </AdminChartCard>
          </div>

          {/* Token & Estimated Cost Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AdminChartCard
              title="Token Consumption Over Time"
              subtitle="Recorded from Gemini usageMetadata when returned"
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="totalTokens"
                      name="Total Tokens"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.25}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>

            <AdminChartCard
              title="Estimated API Cost Trends (USD)"
              subtitle="Estimated using configurable Platform Settings pricing"
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="estimatedCostUsd"
                      name="Est. Cost ($)"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>
          </div>

          {/* Usage by User Table */}
          <AdminChartCard
            title="AI Usage by User"
            subtitle="Top consumers in selected period (automatically anonymized for Analyst role)"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 uppercase">
                    <th className="py-2.5 px-3">User</th>
                    <th className="py-2.5 px-3">Requests</th>
                    <th className="py-2.5 px-3">Success</th>
                    <th className="py-2.5 px-3">Failed</th>
                    <th className="py-2.5 px-3">Tokens</th>
                    <th className="py-2.5 px-3">Est. Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {byUser.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No per-user AI usage data in this period.
                      </td>
                    </tr>
                  ) : (
                    byUser.map((u, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3">
                          <p className="font-medium text-slate-900 dark:text-white">{u.fullName}</p>
                          {u.email && <p className="text-[11px] text-slate-500">{u.email}</p>}
                        </td>
                        <td className="py-2.5 px-3 font-mono">{u.totalRequests}</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-600 dark:text-emerald-400">
                          {u.successfulRequests}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-rose-600 dark:text-rose-400">
                          {u.failedRequests}
                        </td>
                        <td className="py-2.5 px-3 font-mono">
                          {u.tokensAvailable ? u.totalTokens.toLocaleString() : 'Unavailable'}
                        </td>
                        <td className="py-2.5 px-3 font-mono">
                          {u.tokensAvailable ? `$${u.estimatedCostUsd.toFixed(5)}` : 'Unavailable'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </AdminChartCard>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminAIUsage;
