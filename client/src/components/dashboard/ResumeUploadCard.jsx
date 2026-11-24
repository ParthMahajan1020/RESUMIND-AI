import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, FileText, ArrowRight, CheckCircle2 } from 'lucide-react';
import Button from '../ui/Button.jsx';
import ResumeDropzone from '../resume/ResumeDropzone.jsx';
import { formatFileSize } from '../../utils/formatters.js';

export const ResumeUploadCard = ({ latestResume, count = 0, onUploadSuccess }) => {
  const [showUploader, setShowUploader] = useState(false);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Resume Overview
              </h3>
              <p className="text-xs text-slate-500">
                {count} {count === 1 ? 'resume document' : 'resume documents'} in your workspace
              </p>
            </div>
          </div>

          <Link to="/resume-analysis">
            <Button variant="outline" size="sm">
              Manage
            </Button>
          </Link>
        </div>

        {/* Latest resume snippet if available */}
        {latestResume ? (
          <div className="my-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">
                  {latestResume.originalName || latestResume.fileName}
                </p>
                <p className="text-[11px] text-slate-400">
                  {formatFileSize(latestResume.fileSize)} • Uploaded{' '}
                  {new Date(latestResume.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Latest
            </span>
          </div>
        ) : (
          <p className="text-xs text-slate-500 my-4 leading-relaxed">
            Upload your resume to unlock intelligent ATS scoring, skill verification, and customized career roadmaps.
          </p>
        )}

        {/* Quick Uploader Dropzone Toggle */}
        {showUploader ? (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <ResumeDropzone
              onUploadSuccess={(newResume) => {
                setShowUploader(false);
                if (onUploadSuccess) onUploadSuccess(newResume);
              }}
            />
          </div>
        ) : null}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowUploader(!showUploader)}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
        >
          {showUploader ? 'Collapse Uploader' : '+ Quick Upload Resume'}
        </button>

        <Link
          to="/resume-analysis"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
        >
          Open Workspace <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default ResumeUploadCard;
