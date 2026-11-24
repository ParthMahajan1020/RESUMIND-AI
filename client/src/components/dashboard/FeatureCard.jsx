import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, CheckCircle2 } from 'lucide-react';

export const FeatureCard = ({
  title,
  description,
  icon: Icon,
  status = 'Coming Soon',
  link,
  actionLabel = 'Explore',
  color = 'from-indigo-500 to-violet-600',
}) => {
  const isAvailable = status === 'Active';

  const cardContent = (
    <div className="h-full bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between group">
      <div>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div
            className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${color} text-white flex items-center justify-center shadow-md shadow-indigo-500/10 group-hover:scale-105 transition-transform duration-200`}
          >
            {Icon && <Icon className="w-5 h-5" />}
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              isAvailable
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
          >
            {isAvailable ? (
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            ) : (
              <Lock className="w-3 h-3 text-slate-400" />
            )}
            {status}
          </span>
        </div>

        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
          {title}
        </h3>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          {description}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
        <span className={isAvailable ? 'text-indigo-600' : 'text-slate-400'}>
          {isAvailable ? actionLabel : 'In Development'}
        </span>
        <span
          className={`inline-flex items-center gap-1 ${
            isAvailable
              ? 'text-indigo-600 group-hover:translate-x-0.5 transition-transform'
              : 'text-slate-300'
          }`}
        >
          <ArrowUpRight className="w-4 h-4" />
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
