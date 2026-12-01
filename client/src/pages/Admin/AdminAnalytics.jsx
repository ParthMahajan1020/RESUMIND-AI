import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Repeat,
  CheckCircle2,
  Activity,
  Award,
  Mic
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
  AdminKpiCard,
  AdminChartCard,
  AdminChartTooltip,
  AdminDateRangeSelector,
  AdminSkeletonGrid
} from '../../components/admin/AdminPrimitives.jsx';

export const AdminAnalytics = () => {
  const { resolvedTheme } = useAdminTheme();
  const isDark = resolvedTheme === 'dark';

  const [range, setRange] = useState('30d');
  const [customDates, setCustomDates] = useState({ startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [userStats, setUserStats] = useState(null);
  const [featureStats, setFeatureStats] = useState(null);
  const [engagementStats, setEngagementStats] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params =
        range === 'custom' && customDates.startDate && customDates.endDate
          ? { range, ...customDates }
          : { range };

      const [uRes, fRes, eRes] = await Promise.all([
        adminService.getUserAnalytics(params),
        adminService.getFeatureAnalytics(params),
        adminService.getEngagementAnalytics(params)
      ]);

      setUserStats(uRes.data);
      setFeatureStats(fRes.data);
      setEngagementStats(eRes.data);
    } catch (err) {
      setError(err.customMessage || 'Failed to load platform analytics');
    } finally {
      setLoading(false);
    }
  }, [range, customDates]);

  useEffect(() => {
    if (range === 'custom' && (!customDates.startDate || !customDates.endDate)) return;
    const timer = setTimeout(() => {
      fetchAnalytics();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchAnalytics, range, customDates]);

  const gridStroke = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const axisTick = { fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' };

  return (
    <AdminLayout
      title="Platform Analytics"
      subtitle="Cohort retention, feature adoption, completion rates, and engagement stickiness"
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

      {loading && !userStats ? (
        <AdminSkeletonGrid count={6} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <AdminKpiCard
              title="Verification Rate"
              value={userStats?.summary?.verificationRatePercent}
              suffix="%"
              decimals={1}
              icon={CheckCircle2}
              accent="emerald"
            />
            <AdminKpiCard
              title="Multi-Day Return Rate"
              value={userStats?.summary?.returnRatePercent}
              suffix="%"
              decimals={1}
              unavailableLabel="No active cohort"
              icon={Repeat}
              accent="indigo"
            />
            <AdminKpiCard
              title="DAU / MAU Stickiness"
              value={engagementStats?.metrics?.stickinessPercent}
              suffix="%"
              decimals={1}
              unavailableLabel="No MAU baseline"
              icon={Activity}
              accent="sky"
            />
            <AdminKpiCard
              title="Monthly Active (MAU)"
              value={engagementStats?.metrics?.mau}
              icon={Users}
              accent="violet"
            />
            <AdminKpiCard
              title="Interview Completion"
              value={featureStats?.completionRates?.interviewCompletionRate}
              suffix="%"
              decimals={1}
              unavailableLabel="No interviews"
              icon={Mic}
              accent="amber"
            />
            <AdminKpiCard
              title="Assessment Completion"
              value={featureStats?.completionRates?.assessmentCompletionRate}
              suffix="%"
              decimals={1}
              unavailableLabel="No assessments"
              icon={Award}
              accent="emerald"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AdminChartCard
              title="Registration vs Active User Trends"
              subtitle="Acquisition and daily/monthly activity trajectory"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={userStats?.trends || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="activeUsers"
                      name="Active Users"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.2}
                    />
                    <Area
                      type="monotone"
                      dataKey="registrations"
                      name="Registrations"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>

            <AdminChartCard
              title="Feature Ranking & Adoption"
              subtitle={`Most used: ${featureStats?.mostUsedFeature || 'N/A'} · Least used: ${featureStats?.leastUsedFeature || 'N/A'}`}
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={featureStats?.features || []} layout="vertical" margin={{ left: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                    <XAxis type="number" tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={axisTick}
                      tickLine={false}
                      axisLine={false}
                      width={120}
                    />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Bar dataKey="count" name="Records Created" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>
          </div>

          <AdminChartCard
            title="Category Adoption Across User Base"
            subtitle="Percentage of registered users interacting with each capability category"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(engagementStats?.categoryAdoption || []).length === 0 ? (
                <p className="text-xs text-slate-400">No category adoption data in this period.</p>
              ) : (
                engagementStats.categoryAdoption.map((cat) => (
                  <div
                    key={cat.category}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30"
                  >
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold capitalize text-slate-800 dark:text-slate-200">
                        {cat.category}
                      </span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">
                        {cat.adoptionPercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${Math.min(100, cat.adoptionPercent)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2">
                      {cat.uniqueUsers} users · {cat.events} events
                    </p>
                  </div>
                ))
              )}
            </div>
          </AdminChartCard>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminAnalytics;
