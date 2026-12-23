export default function StreakCalendarStrip({ days = [] }) {
  if (days.length === 0) {
    return <p className="text-xs text-txt-secondary">No settled daily cycles yet. Your first 05:30 AM cycle will appear here.</p>;
  }

  return (
    <div className="grid grid-cols-7 gap-2 sm:grid-cols-10">
      {days.map((d) => {
        const bg = d.successfulDay
          ? 'border-status-success/50 bg-status-success/25 text-status-success shadow-glowGreen'
          : d.xpLost > d.xpEarned
          ? 'border-status-danger/45 bg-status-danger/20 text-status-danger'
          : 'border-white/10 bg-white/[0.05] text-txt-secondary';

        return (
          <div
            key={d.date}
            title={`${d.date}: +${d.xpEarned} / -${d.xpLost} XP (${d.successfulDay ? 'Streak Day' : 'Missed Goal'})`}
            className={`flex aspect-square flex-col items-center justify-center rounded-lg border text-[10px] font-semibold ${bg}`}
          >
            <span>{d.date.slice(8)}</span>
          </div>
        );
      })}
    </div>
  );
}