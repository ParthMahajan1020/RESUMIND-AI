import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  ShieldAlert,
  FileText,
  Sparkles,
  Briefcase,
  Award,
  Mic,
  ClipboardList,
  Activity,
  CalendarCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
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

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6', '#f97316'];
const VERIFICATION_COLORS = ['#10b981', '#64748b', '#f43f5e'];

export const AdminOverview = () => {
  const { resolvedTheme } = useAdminTheme();
  const isDark = resolvedTheme === 'dark';

  const [range, setRange] = useState('30d');
  const [customDates, setCustomDates] = useState({ startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState({ series: [], verificationDistribution: [] });
  const [featureUsage, setFeatureUsage] = useState({ featureDistribution: [], aiFeatureUsage: [] });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params =
        range === 'custom' && customDates.startDate && customDates.endDate
          ? { range, ...customDates }
          : { range };

      const [ovRes, trRes, fuRes] = await Promise.all([
        adminService.getDashboardOverview(params),
        adminService.getDashboardTrends(params),
        adminService.getFeatureUsage(params)
      ]);

      setOverview(ovRes.data.kpis);
      setTrends({
        series: trRes.data.series || [],
        verificationDistribution: trRes.data.verificationDistribution || []
      });
      setFeatureUsage({
        featureDistribution: fuRes.data.featureDistribution || [],
        aiFeatureUsage: fuRes.data.aiFeatureUsage || []
      });
    } catch (err) {
      setError(err.customMessage || 'Failed to load dashboard metrics');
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

  const kpiCards = overview
    ? [
        {
          title: 'Total Registered Users',
          value: overview.totalUsers?.value,
          comparison: overview.totalUsers?.comparison,
          icon: Users,
          accent: 'indigo'
        },
        {
          title: 'Active Users Today',
          value: overview.activeUsersToday?.value,
          icon: Activity,
          accent: 'emerald'
        },
        {
          title: 'Active Users (7d)',
          value: overview.activeUsersWeek?.value,
          icon: CalendarCheck,
          accent: 'sky'
        },
        {
          title: 'Active Users (30d)',
          value: overview.activeUsersMonth?.value,
          icon: Users,
          accent: 'violet'
        },
        {
          title: 'Verified Users',
          value: overview.verifiedUsers?.value,
          icon: UserCheck,
          accent: 'emerald'
        },
        {
          title: 'Unverified Users',
          value: overview.unverifiedUsers?.value,
          icon: UserX,
          accent: 'amber'
        },
        {
          title: 'Suspended Accounts',
          value: overview.suspendedAccounts?.value,
          icon: ShieldAlert,
          accent: 'rose'
        },
        {
          title: 'Resumes Uploaded',
          value: overview.totalResumes?.value,
          comparison: overview.totalResumes?.comparison,
          icon: FileText,
          accent: 'indigo'
        },
        {
          title: 'Resume Analyses',
          value: overview.totalResumeAnalyses?.value,
          comparison: overview.totalResumeAnalyses?.comparison,
          icon: Sparkles,
          accent: 'violet'
        },
        {
          title: 'Job Matches',
          value: overview.totalJobMatches?.value,
          icon: Briefcase,
          accent: 'sky'
        },
        {
          title: 'Skill Assessments',
          value: overview.totalSkillAssessments?.value,
          icon: Award,
          accent: 'amber'
        },
        {
          title: 'AI Interviews',
          value: overview.totalAIInterviews?.value,
          icon: Mic,
          accent: 'emerald'
        },
        {
          title: 'Applications Tracked',
          value: overview.totalJobApplications?.value,
          icon: ClipboardList,
          accent: 'indigo'
        }
      ]
    : [];

  return (
    <AdminLayout
      title="Platform Overview"
      subtitle="Real-time operational telemetry and platform growth metrics from MongoDB"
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
        <div className="mb-6 p-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {loading && !overview ? (
        <div className="space-y-6">
          <AdminSkeletonGrid count={8} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* 13 Real-Data Animated KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {kpiCards.map((card, idx) => (
              <AdminKpiCard key={card.title} {...card} delay={idx * 0.025} />
            ))}
          </div>

          {/* Row 1: User Registration Growth & Daily Active Users */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AdminChartCard
              title="User Registration Growth"
              subtitle="New account signups over selected period"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends.series}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="registrations"
                      name="Registrations"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>

            <AdminChartCard
              title="Daily Active Users"
              subtitle="Unique users generating platform activity"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends.series}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="activeUsers"
                      name="Active Users"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>
          </div>

          {/* Row 2: Resume Uploads Over Time & AI Feature Usage */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AdminChartCard
              title="Resume Uploads Over Time"
              subtitle="Document ingestion volume"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends.series}>
                    <defs>
                      <linearGradient id="resumeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="resumeUploads"
                      name="Resume Uploads"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="url(#resumeAreaGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>

            <AdminChartCard
              title="AI Feature Usage"
              subtitle="Gemini requests by product module"
            >
              <div className="h-72 w-full">
                {featureUsage.aiFeatureUsage.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No AI requests recorded in this period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={featureUsage.aiFeatureUsage} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                      <XAxis type="number" tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="feature"
                        tick={axisTick}
                        tickLine={false}
                        axisLine={false}
                        width={110}
                      />
                      <Tooltip content={<AdminChartTooltip />} />
                      <Bar dataKey="requests" name="AI Requests" fill="#6366f1" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </AdminChartCard>
          </div>

          {/* Row 3: User Engagement + Feature Distribution Donut + Verification Distribution Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <AdminChartCard
              title="User Engagement Velocity"
              subtitle="Total platform events vs active users"
              className="lg:col-span-1"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trends.series}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
                    <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<AdminChartTooltip />} />
                    <Bar dataKey="engagementEvents" name="Events" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    <Line
                      type="monotone"
                      dataKey="activeUsers"
                      name="Active Users"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>

            <AdminChartCard
              title="Feature Usage Distribution"
              subtitle="Share of created artifacts across modules"
            >
              <div className="h-72 w-full">
                {featureUsage.featureDistribution.every((f) => f.count === 0) ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No feature activity recorded in this period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={featureUsage.featureDistribution.filter((f) => f.count > 0)}
                        dataKey="count"
                        nameKey="feature"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                      >
                        {featureUsage.featureDistribution
                          .filter((f) => f.count > 0)
                          .map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                      </Pie>
                      <Tooltip content={<AdminChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </AdminChartCard>

            <AdminChartCard
              title="Account Verification Distribution"
              subtitle="Verified, unverified, and suspended accounts"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={trends.verificationDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {trends.verificationDistribution.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={VERIFICATION_COLORS[idx % VERIFICATION_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<AdminChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </AdminChartCard>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOverview;
