import { FileText, Trash2, CheckCircle2 } from 'lucide-react';
import { formatFileSize, getFileExtensionLabel } from '../../utils/formatters.js';

export const ResumePreview = ({ file, onRemove, isUploaded = false, uploadedAt }) => {
  if (!file) return null;

  const fileName = file.name || file.originalName || file.fileName;
  const fileSize = file.size || file.fileSize;
  const extLabel = getFileExtensionLabel(fileName);

  return (
    <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex flex-col items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
          <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-500 -mt-0.5">
            {extLabel}
          </span>
        </div>

        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate" title={fileName}>
            {fileName}
          </p>
          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
            <span>{formatFileSize(fileSize)}</span>
            {isUploaded && (
              <>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                  <CheckCircle2 className="w-3 h-3" /> Saved on Server
                </span>
                {uploadedAt && (
                  <>
                    <span>•</span>
                    <span>{new Date(uploadedAt).toLocaleDateString()}</span>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
          title="Remove resume"
          aria-label="Remove resume"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default ResumePreview;
