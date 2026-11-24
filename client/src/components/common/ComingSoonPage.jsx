import { Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import Button from '../ui/Button.jsx';

export const ComingSoonPage = ({
  title,
  subtitle,
  description,
  icon: Icon,
  phase = 'Phase 2',
}) => {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto py-12 text-center">
        <div className="bg-white rounded-3xl p-8 sm:p-14 border border-slate-200/80 shadow-xs space-y-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-xs">
            {Icon ? <Icon className="w-8 h-8" /> : <Clock className="w-8 h-8" />}
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Clock className="w-3.5 h-3.5" /> Scheduled for {phase}
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {description || subtitle}
            </p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/resume-analysis">
              <Button variant="primary" size="md" icon={ArrowRight}>
                Try Resume Intelligence
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline" size="md">
                Return to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ComingSoonPage;
