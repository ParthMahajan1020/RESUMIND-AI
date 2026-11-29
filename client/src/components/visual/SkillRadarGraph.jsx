import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

const defaultRadarData = [
  { subject: 'ATS Quality', value: 70 },
  { subject: 'Verified Skills', value: 50 },
  { subject: 'Interview AI', value: 75 },
  { subject: 'Roadmap Fit', value: 60 },
  { subject: 'Readiness', value: 65 },
  { subject: 'Recruiter Match', value: 70 },
];

export const SkillRadarGraph = ({
  data = defaultRadarData,
  isDark = true,
}) => {
  const chartData = Array.isArray(data) && data.length > 0 ? data : defaultRadarData;

  return (
    <div className="w-full h-64 select-none flex items-center justify-center min-h-[256px]">
      <ResponsiveContainer width="100%" height="100%" minHeight={200}>
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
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
