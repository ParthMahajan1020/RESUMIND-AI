import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

export const SkillRadarGraph = ({
  data = [
    { subject: 'Architecture', value: 92 },
    { subject: 'Algorithms', value: 85 },
    { subject: 'Full Stack', value: 95 },
    { subject: 'Database', value: 88 },
    { subject: 'DevOps / Cloud', value: 78 },
    { subject: 'Leadership', value: 82 },
  ],
  isDark = true,
}) => {
  return (
    <div className="w-full h-64 select-none flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke={isDark ? '#1e293b' : '#e2e8f0'} />
          <PolarAngleAxis
            dataKey="subject"
            tick={{
              fill: isDark ? '#94a3b8' : '#64748b',
              fontSize: 10,
              fontWeight: 700,
            }}
          />
          <Radar
            name="Competency"
            dataKey="value"
            stroke="#6366f1"
            fill="#6366f1"
            fillOpacity={isDark ? 0.35 : 0.25}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SkillRadarGraph;
