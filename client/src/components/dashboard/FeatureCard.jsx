import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, CheckCircle2 } from 'lucide-react';

export const FeatureCard = ({
  title,
  description,
  icon: Icon,
  status = 'Active',
  link,
  actionLabel = 'Explore',
  color = 'from-indigo-500 to-violet-600',
}) => {
  const isAvailable = status === 'Active';

  const cardContent = (
    <div className="h-full bg-white dark:bg-slate-900/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-800 hover:shadow-md transition-all duration-150 flex flex-col justify-between group">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div
            className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${color} text-white flex items-center justify-center shadow-md shadow-indigo-500/15 group-hover:scale-105 transition-transform duration-150`}
          >
            {Icon && <Icon className="w-5 h-5" />}
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
              isAvailable
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAvailable ? (
              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Lock className="w-3 h-3 text-slate-400" />
            )}
            {status}
          </span>
        </div>

        <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2">
          {description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
        <span
          className={
            isAvailable
              ? 'text-indigo-600 dark:text-indigo-400 group-hover:underline'
              : 'text-slate-400 dark:text-slate-600'
          }
        >
          {isAvailable ? actionLabel : 'In Development'}
        </span>
        <span
          className={`inline-flex items-center gap-1 ${
            isAvailable
              ? 'text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform'
              : 'text-slate-300 dark:text-slate-700'
          }`}
        >
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );

  if (link && isAvailable) {
    return <Link to={link}>{cardContent}</Link>;
  }

  if (link) {
    return <Link to={link}>{cardContent}</Link>;
  }

  return <div>{cardContent}</div>;
};

export default FeatureCard;
