import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function WeeklyProductivityChart({ data = [] }) {
  const chartData = data.map((d) => ({
    day: d.date.slice(5),
    earned: d.xpEarned,
    lost: d.xpLost,
    completed: d.positiveCompleted,
    avoided: d.negativeAvoided,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-txt-secondary">
        Complete quests to populate your weekly XP chart.
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
          <YAxis stroke="#94A3B8" fontSize={11} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111528',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '12px',
              color: '#F8FAFC',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="earned" name="XP Earned" fill="#22C55E" radius={[6, 6, 0, 0]} />
          <Bar dataKey="lost" name="XP Lost" fill="#EF4444" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}