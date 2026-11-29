import { useState, useEffect } from 'react';
import { Eye } from 'lucide-react';

export const RecruiterHeatmapSimulator = ({
  score = 88,
  verdict = 'STRONG_SHORTLIST',
}) => {
  const [seconds, setSeconds] = useState(6);
  const [activeZone, setActiveZone] = useState('HEADER');

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => (prev <= 1 ? 6 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const scanZones = [
    { id: 'HEADER', label: 'Identity & Title', time: '0.8s', weight: 'High' },
    { id: 'METRICS', label: 'Quantifiable Impact', time: '2.1s', weight: 'Critical' },
    { id: 'STACK', label: 'Tech Stack Density', time: '1.4s', weight: 'High' },
    { id: 'EXPERIENCE', label: 'Career Trajectory', time: '1.7s', weight: 'Medium' },
  ];

  return (
    <div className="w-full bg-white/70 dark:bg-slate-900/80 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-5 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
              Attention Heatmap (AI Simulation)
            </span>
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              6-Second Technical Screening Attention Map
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Animated 6-Second Dial */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs font-black text-slate-800 dark:text-slate-200" title="Simulated screening window">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span>0{seconds}s scan</span>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
            {verdict.replace(/_/g, ' ')} ({score}%)
          </span>
        </div>
      </div>

      {/* Simulated Document Heatmap View */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {scanZones.map((zone) => {
          const isSelected = activeZone === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => setActiveZone(zone.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-300 dark:border-rose-800 shadow-xs'
                  : 'bg-slate-50/50 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/60 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                  {zone.time}
                </span>
                <span
                  className={`text-[9px] font-black px-1.5 py-0.2 rounded-md uppercase ${
                    zone.weight === 'Critical'
                      ? 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300'
                      : 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                  }`}
                >
                  {zone.weight}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">{zone.label}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RecruiterHeatmapSimulator;
