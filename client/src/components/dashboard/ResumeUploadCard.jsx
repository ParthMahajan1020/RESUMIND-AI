import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, FileText, ArrowRight, CheckCircle2 } from 'lucide-react';
import Button from '../ui/Button.jsx';
import ResumeDropzone from '../resume/ResumeDropzone.jsx';
import { formatFileSize } from '../../utils/formatters.js';

export const ResumeUploadCard = ({ latestResume, count = 0, onUploadSuccess }) => {
  const [showUploader, setShowUploader] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Resume Assets
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {count} {count === 1 ? 'document' : 'documents'} analyzed in workspace
              </p>
            </div>
          </div>

          <Link to="/resume-analysis">
            <Button variant="outline" size="sm" className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200">
              Audit
            </Button>
          </Link>
        </div>

        {/* Latest resume snippet if available */}
        {latestResume ? (
          <div className="my-3.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                  {latestResume.originalName || latestResume.fileName}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                  {formatFileSize(latestResume.fileSize)} • Uploaded{' '}
                  {latestResume.createdAt ? new Date(latestResume.createdAt).toLocaleDateString() : 'Recently'}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40">
              <CheckCircle2 className="w-3 h-3" /> Active
            </span>
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 my-3 leading-relaxed">
            Upload a resume to trigger automated ATS scoring, recruiter simulations, and verified skill diagnostics.
          </p>
        )}

        {/* Quick Uploader Dropzone Toggle */}
        {showUploader && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <ResumeDropzone
              onUploadSuccess={(newResume) => {
                setShowUploader(false);
                if (onUploadSuccess) onUploadSuccess(newResume);
              }}
            />
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowUploader(!showUploader)}
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
        >
          {showUploader ? 'Cancel Upload' : '+ Quick Upload Resume'}
        </button>

        <Link
          to="/resume-analysis"
          className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1"
        >
          View Diagnostics <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default ResumeUploadCard;
