import { motion } from 'framer-motion';

export const UploadProgress = ({ progress = 0, fileName }) => {
  return (
    <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
        <span className="truncate max-w-[200px]">{fileName || 'Uploading file...'}</span>
        <span className="text-indigo-600">{progress}%</span>
      </div>

      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ ease: 'easeOut', duration: 0.2 }}
        />
      </div>
    </div>
  );
};

export default UploadProgress;
