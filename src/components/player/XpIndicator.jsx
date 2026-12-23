import { Sparkles, TrendingDown } from 'lucide-react';

export default function XpIndicator({ reward, penalty, amount, compact = false }) {
  if (typeof amount === 'number') {
    const positive = amount >= 0;
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-semibold ${
          positive
            ? 'border-status-success/35 bg-status-success/10 text-status-success'
            : 'border-status-danger/35 bg-status-danger/10 text-status-danger'
        }`}
      >
        {positive ? <Sparkles className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
        {positive ? `+${amount}` : amount} XP
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded-lg border border-status-success/35 bg-status-success/10 font-semibold text-status-success ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        +{reward} XP
      </span>
      <span
        className={`inline-flex items-center gap-1 rounded-lg border border-status-danger/35 bg-status-danger/10 font-semibold text-status-danger ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        -{penalty} XP
      </span>
    </div>
  );
}