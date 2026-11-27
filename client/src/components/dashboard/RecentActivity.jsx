import { FileText, Clock, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatFileSize } from '../../utils/formatters.js';

export const RecentActivity = ({ resumes = [] }) => {
  if (!resumes || resumes.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800/80 shadow-xs text-center flex flex-col items-center justify-center h-full">
        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-2.5">
          <Clock className="w-5 h-5" />
        </div>
        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">No activity yet</h4>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 max-w-xs leading-relaxed">
          Uploaded resumes, ATS scores, and recruiter screening audits will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight">
            Recent Activity
          </h4>
          <Link
            to="/resume-analysis"
            className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
          >
            All <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {resumes.slice(0, 4).map((resume) => (
            <div key={resume._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 dark:text-slate-200 truncate text-xs">
                    {resume.originalName || resume.fileName}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">
                    Uploaded • {formatFileSize(resume.fileSize)}
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                {resume.createdAt ? new Date(resume.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                }) : 'Recently'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecentActivity;
