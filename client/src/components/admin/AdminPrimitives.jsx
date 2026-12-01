import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * Smooth animated numerical counter respecting prefers-reduced-motion
 */
export const AnimatedCounter = ({ value = 0, duration = 650, prefix = '', suffix = '', decimals = 0 }) => {
  const shouldReduceMotion = useReducedMotion();
  const numericTarget = typeof value === 'number' && !Number.isNaN(value) ? value : 0;
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? numericTarget : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      return;
    }

    let frameId;
    const startTime = performance.now();
    const startVal = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = startVal + (numericTarget - startVal) * eased;
      setDisplayValue(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numericTarget, duration, shouldReduceMotion]);

  const effectiveValue = shouldReduceMotion ? numericTarget : displayValue;
  const formatted =
    decimals > 0
      ? effectiveValue.toFixed(decimals)
      : Math.round(effectiveValue).toLocaleString();

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

/**
 * Premium KPI Card with animated counter and optional historical comparison
 */
export const AdminKpiCard = ({
  title,
  value,
  icon: Icon,
  comparison = null,
  accent = 'indigo',
  suffix = '',
  prefix = '',
  decimals = 0,
  unavailableLabel = null,
  delay = 0
}) => {
  const shouldReduceMotion = useReducedMotion();

  const accentStyles = {
    indigo: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20'
  };

  const growth = comparison?.hasHistoricalBaseline ? comparison.growthPercent : null;

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
      className="group relative rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#0c1120] p-5 shadow-xs hover:shadow-md dark:hover:border-slate-700/80 transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {title}
          </p>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {value === null || value === undefined ? (
              <span className="text-base font-medium text-slate-400 dark:text-slate-500">
                {unavailableLabel || 'Unavailable'}
              </span>
            ) : (
              <AnimatedCounter
                value={value}
                prefix={prefix}
                suffix={suffix}
                decimals={decimals}
              />
            )}
          </div>
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              accentStyles[accent] || accentStyles.indigo
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {growth !== null && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          {growth > 0 ? (
            <span className="inline-flex items-center gap-0.5 font-medium text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />+{growth}%
            </span>
          ) : growth < 0 ? (
            <span className="inline-flex items-center gap-0.5 font-medium text-rose-600 dark:text-rose-400">
              <TrendingDown className="w-3.5 h-3.5" />
              {growth}%
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 font-medium text-slate-500">
              <Minus className="w-3.5 h-3.5" />0%
            </span>
          )}
          <span className="text-slate-400 dark:text-slate-500">vs prev period</span>
        </div>
      )}
    </motion.div>
  );
};

export const AdminStatusBadge = ({ status }) => {
  const normalized = String(status || 'unknown').toLowerCase();
  const styles = {
    active: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    healthy: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    configured: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    verified: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    mock: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20',
    info: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20',
    warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    degraded: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    rate_limited: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    pending_deletion: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    unverified: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
    unconfigured: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
    suspended: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    unhealthy: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    failed: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    failure: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    denied: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    error: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    critical: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${
        styles[normalized] || styles.unverified
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {normalized.replace(/_/g, ' ')}
    </span>
  );
};

export const AdminRoleBadge = ({ role }) => {
  const styles = {
    SUPER_ADMIN: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
    ADMIN: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    SUPPORT_ADMIN: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    ANALYST: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold tracking-wide border ${
        styles[role] || styles.ANALYST
      }`}
    >
      {role}
    </span>
  );
};

export const AdminChartCard = ({ title, subtitle, action, children, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#0c1120] p-5 shadow-xs ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      {children}
    </motion.div>
  );
};

export const AdminChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl text-xs">
      {label && (
        <p className="font-medium text-slate-900 dark:text-slate-100 mb-1.5 border-b border-slate-100 dark:border-slate-800 pb-1">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}:
            </span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminDateRangeSelector = ({
  range,
  onRangeChange,
  startDate,
  endDate,
  onCustomDateChange
}) => {
  const options = [
    { value: '7d', label: '7D' },
    { value: '30d', label: '30D' },
    { value: '90d', label: '90D' },
    { value: '12m', label: '12M' },
    { value: 'custom', label: 'Custom' }
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onRangeChange(opt.value)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              range === opt.value
                ? 'bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {range === 'custom' && onCustomDateChange && (
        <div className="flex items-center gap-1.5 text-xs">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => onCustomDateChange('startDate', e.target.value)}
            className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1120] text-slate-800 dark:text-slate-200 text-xs"
          />
          <span className="text-slate-400">–</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => onCustomDateChange('endDate', e.target.value)}
            className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1120] text-slate-800 dark:text-slate-200 text-xs"
          />
        </div>
      )}
    </div>
  );
};

export const AdminSkeletonGrid = ({ count = 4 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="h-28 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1120] p-5 animate-pulse"
      >
        <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-7 w-16 rounded bg-slate-200 dark:bg-slate-800 mt-3" />
      </div>
    ))}
  </div>
);
