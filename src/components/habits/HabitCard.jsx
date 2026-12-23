import { AlertOctagon, History, Loader2, RotateCcw, ShieldCheck, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { DIFFICULTY_STYLES, STATUS_STYLES, formatDateTime } from '../../utils/formatters';
import XpIndicator from '../player/XpIndicator';

export default function HabitCard({ item, onCheckin, onOpenCorrection, onViewHistory }) {
  const [busyStatus, setBusyStatus] = useState(null);

  const title = item.habitName || item.title;
  const checkinId = item.checkinId || item.habitCheckinId;
  const status = item.checkinStatus || 'PENDING';
  const notes = item.notes ?? item.checkinNotes;
  const isPending = status === 'PENDING';

  const handleAction = async (nextStatus) => {
    if (!onCheckin) return;
    setBusyStatus(nextStatus);
    try {
      await onCheckin(item, nextStatus);
    } finally {
      setBusyStatus(null);
    }
  };

  return (
    <div
      className={`glass-card-hover flex flex-col justify-between gap-4 border-l-4 p-4 sm:flex-row sm:items-center ${
        status === 'AVOIDED'
          ? 'border-l-status-success bg-status-success/[0.04]'
          : status === 'PERFORMED'
          ? 'border-l-status-danger bg-status-danger/[0.06]'
          : status === 'EXCUSED'
          ? 'border-l-status-warning bg-status-warning/[0.04]'
          : 'border-l-status-danger/60'
      }`}
    >
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border border-status-danger/35 bg-status-danger/10 px-2 py-0.5 text-[10px] font-bold uppercase text-status-danger">
            <AlertOctagon className="h-3 w-3" />
            Not-to-Do
          </span>
          {item.difficulty && (
            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${DIFFICULTY_STYLES[item.difficulty]}`}>
              {item.difficulty}
            </span>
          )}
          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${STATUS_STYLES[status]}`}>
            {status}
          </span>
        </div>

        <div>
          <h4 className="font-display text-base font-semibold text-txt-primary">{title}</h4>
          {notes && <p className="mt-0.5 text-xs italic text-txt-secondary">“{notes}”</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-txt-secondary">
          <span className="text-status-success font-medium">Avoid: +{item.xpReward} XP</span>
          <span className="text-status-danger font-medium">Perform: -{item.xpPenalty} XP</span>
          {item.checkedAt && <span>Logged {formatDateTime(item.checkedAt)}</span>}
          {isPending && (
            <span className="text-status-warning">Awaiting check-in (never auto-penalized by default)</span>
          )}
        </div>
      </div>

      {/* Check-in / Correction Controls */}
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {isPending ? (
          <>
            <button
              onClick={() => handleAction('AVOIDED')}
              disabled={Boolean(busyStatus)}
              className="btn-success px-3 py-2 text-xs"
            >
              {busyStatus === 'AVOIDED' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              Avoided (+{item.xpReward})
            </button>
            <button
              onClick={() => handleAction('PERFORMED')}
              disabled={Boolean(busyStatus)}
              className="btn-danger px-3 py-2 text-xs"
            >
              {busyStatus === 'PERFORMED' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldOff className="h-3.5 w-3.5" />
              )}
              Performed (-{item.xpPenalty})
            </button>
            <button
              onClick={() => handleAction('EXCUSED')}
              disabled={Boolean(busyStatus)}
              className="btn-ghost px-2.5 py-2 text-xs"
              title="Excuse occurrence (0 XP)"
            >
              Excuse
            </button>
          </>
        ) : (
          <>
            {item.xpAwarded > 0 && <XpIndicator amount={item.xpAwarded} />}
            {item.xpDeducted > 0 && <XpIndicator amount={-item.xpDeducted} />}
            {checkinId && onOpenCorrection && (
              <button
                onClick={() => onOpenCorrection({ ...item, checkinId, title, status })}
                className="btn-ghost px-3 py-1.5 text-xs"
                title="Correct accidental check-in (records XP reversal)"
              >
                <RotateCcw className="h-3.5 w-3.5 text-status-warning" />
                Correct
              </button>
            )}
          </>
        )}

        {onViewHistory && (
          <button
            onClick={() => onViewHistory(item.taskId, title)}
            className="rounded-xl border border-white/10 p-2 text-txt-secondary transition hover:bg-white/10 hover:text-brand-cyan"
            title="View habit history"
          >
            <History className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}