import { Link } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  Award,
  UserCheck,
  Layers,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';

export const CareerPathVisualizer = ({
  hasResume = false,
  verifiedSkillsCount = 0,
  interviewRating = 0,
  hasRecruiterScreen = false,
  applicationCount = 0,
}) => {
  const steps = [
    {
      id: 'resume',
      label: 'ATS Audit',
      value: hasResume ? 'Synced' : 'Upload',
      isCompleted: hasResume,
      icon: FileText,
      link: '/resume-analysis',
      color: 'indigo',
    },
    {
      id: 'skills',
      label: 'Proof-of-Work',
      value: `${verifiedSkillsCount} Badges`,
      isCompleted: verifiedSkillsCount > 0,
      icon: Award,
      link: '/skill-lab',
      color: 'violet',
    },
    {
      id: 'recruiter',
      label: 'Recruiter Sim',
      value: hasRecruiterScreen ? 'Cleared' : 'Screen',
      isCompleted: hasRecruiterScreen,
      icon: UserCheck,
      link: '/recruiter-simulator',
      color: 'rose',
    },
    {
      id: 'interview',
      label: 'Bar-Raiser',
      value: interviewRating > 0 ? `${interviewRating}%` : 'Practice',
      isCompleted: interviewRating > 0,
      icon: Sparkles,
      link: '/interview',
      color: 'amber',
    },
    {
      id: 'pipeline',
      label: 'Offers Funnel',
      value: `${applicationCount} Tracked`,
      isCompleted: applicationCount > 0,
      icon: Layers,
      link: '/applications',
      color: 'emerald',
    },
  ];

  return (
    <div className="w-full select-none">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 relative">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <Link
              key={step.id}
              to={step.link}
              className={`group relative p-3.5 rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden ${
                step.isCompleted
                  ? 'bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-indigo-900/50 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-600'
                  : 'bg-slate-50/60 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/60 opacity-80 hover:opacity-100 hover:border-slate-300'
              }`}
            >
              {/* Glow Accent */}
              {step.isCompleted && (
                <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/10 dark:bg-indigo-400/10 rounded-full blur-xl pointer-events-none" />
              )}

              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold ${
                    step.isCompleted
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    0{idx + 1}
                  </span>
                  {step.isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  )}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {step.label}
                </p>
                <p className="text-xs font-black text-slate-900 dark:text-white mt-0.5 truncate">
                  {step.value}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CareerPathVisualizer;
