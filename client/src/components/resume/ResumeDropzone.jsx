import { useState, useRef } from 'react';
import { UploadCloud, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import Button from '../ui/Button.jsx';
import ResumePreview from './ResumePreview.jsx';
import UploadProgress from './UploadProgress.jsx';
import resumeService from '../../services/resumeService.js';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const ResumeDropzone = ({ onUploadSuccess }) => {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const validateFile = (file) => {
    if (!file) return 'No file selected.';

    if (file.size === 0) {
      return 'The selected file is empty. Please choose a valid resume document.';
    }

    if (file.size > MAX_FILE_SIZE) {
      return 'File size exceeds the 10 MB limit. Please upload a smaller file.';
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
      return 'Unsupported format. Please upload a PDF, DOC, or DOCX document.';
    }

    // Secondary mime check if available
    if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
      return 'Invalid file type. Only PDF and Word documents are permitted.';
    }

    return null;
  };

  const handleFile = (file) => {
    setErrorMessage('');
    setSuccessMessage('');

    const error = validateFile(file);
    if (error) {
      setErrorMessage(error);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemoveSelected = () => {
    setSelectedFile(null);
    setUploadProgress(0);
    setErrorMessage('');
    setSuccessMessage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setErrorMessage('');
    setSuccessMessage('');
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const data = await resumeService.uploadResume(selectedFile, (progress) => {
        setUploadProgress(progress);
      });

      if (data && data.success) {
        setSuccessMessage(`"${selectedFile.name}" was uploaded successfully to your workspace.`);
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (onUploadSuccess) {
          onUploadSuccess(data.resume);
        }
      } else {
        setErrorMessage(data?.message || 'Failed to upload resume.');
      }
    } catch (err) {
      setErrorMessage(err?.customMessage || 'An unexpected error occurred during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Error feedback */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Success feedback */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Dropzone Container */}
      {!selectedFile && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-all duration-200 cursor-pointer ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/50 shadow-inner'
              : 'border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileInputChange}
            className="hidden"
          />

          <div className="mx-auto w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 border border-indigo-100">
            <UploadCloud className="w-6 h-6" />
          </div>

          <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
            Upload Your Resume
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
            Drop your resume here or browse files from your device.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-500 font-medium">
            <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200">
              PDF, DOC, DOCX
            </span>
            <span>•</span>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200">
              Max 10 MB
            </span>
          </div>

          <div className="mt-6">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              Browse Files
            </Button>
          </div>
        </div>
      )}

      {/* Selected File Stage */}
      {selectedFile && (
        <div className="space-y-4">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-indigo-900 mb-2">
              <span>Ready to Upload (Local Selection)</span>
              <span className="text-[11px] text-slate-500">Not uploaded to server yet</span>
            </div>
            <ResumePreview file={selectedFile} onRemove={isUploading ? null : handleRemoveSelected} />
          </div>

          {isUploading && (
            <UploadProgress progress={uploadProgress} fileName={selectedFile.name} />
          )}

          <div className="flex items-center justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRemoveSelected}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleUpload}
              isLoading={isUploading}
              disabled={isUploading}
              icon={ArrowRight}
            >
              Upload Resume
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeDropzone;
