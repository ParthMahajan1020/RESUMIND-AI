import { FileText, Clock, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatFileSize } from '../../utils/formatters.js';

export const RecentActivity = ({ resumes = [] }) => {
  if (!resumes || resumes.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-xs text-center">
        <div className="mx-auto w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
          <Clock className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-bold text-slate-800">No activity yet.</h4>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
          Your career activities will appear here as you start using RESUMIND AI.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-slate-900 tracking-tight">Recent Activity</h4>
        <Link
          to="/resume-analysis"
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
        >
          View all <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-slate-100">
        {resumes.slice(0, 5).map((resume) => (
          <div key={resume._id} className="py-3 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-slate-800 truncate">{resume.originalName || resume.fileName}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Uploaded • {formatFileSize(resume.fileSize)}
                </p>
              </div>
            </div>

            <span className="text-[11px] text-slate-400 shrink-0">
              {new Date(resume.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;
