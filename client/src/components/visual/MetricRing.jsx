import { motion } from 'framer-motion';

export const MetricRing = ({
  score = 0,
  size = 120,
  strokeWidth = 8,
  label = 'Score',
  subtitle = '',
  color = 'indigo', // 'indigo' | 'emerald' | 'amber' | 'rose' | 'violet'
}) => {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const validScore = Math.min(Math.max(Number(score) || 0, 0), 100);
  const strokeDashoffset = circumference - (validScore / 100) * circumference;

  const colorVariants = {
    indigo: {
      gradient: ['#6366f1', '#a855f7'],
      glow: 'rgba(99, 102, 241, 0.35)',
      text: 'text-indigo-600 dark:text-indigo-400',
    },
    emerald: {
      gradient: ['#10b981', '#06b6d4'],
      glow: 'rgba(16, 185, 129, 0.35)',
      text: 'text-emerald-600 dark:text-emerald-400',
    },
    amber: {
      gradient: ['#f59e0b', '#f97316'],
      glow: 'rgba(245, 158, 11, 0.35)',
      text: 'text-amber-600 dark:text-amber-400',
    },
    rose: {
      gradient: ['#f43f5e', '#fb7185'],
      glow: 'rgba(244, 63, 94, 0.35)',
      text: 'text-rose-600 dark:text-rose-400',
    },
    violet: {
      gradient: ['#8b5cf6', '#d946ef'],
      glow: 'rgba(139, 92, 246, 0.35)',
      text: 'text-violet-600 dark:text-violet-400',
    },
  };

  const currentTheme = colorVariants[color] || colorVariants.indigo;
  const gradientId = `ring-grad-${color}-${size}`;

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={currentTheme.gradient[0]} />
              <stop offset="100%" stopColor={currentTheme.gradient[1]} />
            </linearGradient>
          </defs>

          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200/70 dark:text-slate-800/80"
            fill="transparent"
          />

          {/* Animated Arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            strokeLinecap="round"
            fill="transparent"
            style={{ filter: `drop-shadow(0 0 6px ${currentTheme.glow})` }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight"
          >
            {validScore}%
          </motion.span>
          {label && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-0.5">
              {label}
            </span>
          )}
        </div>
      </div>

      {subtitle && (
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-2 text-center">
          {subtitle}
        </span>
      )}
    </div>
  );
};

export default MetricRing;
