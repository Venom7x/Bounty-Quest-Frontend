import { Ban, CheckCircle2, Clock, Loader2, Play } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DIFFICULTY_STYLES, PRIORITY_STYLES, STATUS_STYLES, formatTimeShort } from '../../utils/formatters';
import XpIndicator from '../player/XpIndicator';

export default function QuestCard({ quest, onStart, onComplete, onCancel }) {
  const [busyAction, setBusyAction] = useState(null);
  const actionable = quest.status === 'PENDING' || quest.status === 'IN_PROGRESS';

  const runAction = async (name, fn) => {
    if (!fn) return;
    setBusyAction(name);
    try {
      await fn(quest);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      className={`glass-card-hover flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center ${
        quest.status === 'COMPLETED'
          ? 'border-status-success/30 bg-status-success/[0.04]'
          : quest.status === 'MISSED'
          ? 'border-status-danger/30 bg-status-danger/[0.04]'
          : ''
      }`}
    >
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: quest.categoryColor || '#8B5CF6' }}
          />
          <span className="text-xs font-medium text-txt-secondary">{quest.categoryName}</span>
          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${DIFFICULTY_STYLES[quest.difficulty]}`}>
            {quest.difficulty}
          </span>
          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${STATUS_STYLES[quest.status]}`}>
            {quest.status.replace('_', ' ')}
          </span>
          <span className={`text-[11px] font-medium ${PRIORITY_STYLES[quest.priority]}`}>
            · {quest.priority}
          </span>
        </div>

        <div>
          <Link
            to={`/quests/${quest.taskId}`}
            className={`font-display text-base font-semibold transition hover:text-brand-cyan ${
              quest.status === 'COMPLETED' ? 'text-status-success line-through decoration-status-success/60' : 'text-txt-primary'
            }`}
          >
            {quest.title}
          </Link>
          {quest.description && (
            <p className="mt-0.5 line-clamp-1 text-xs text-txt-secondary">{quest.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-txt-secondary">
          <XpIndicator reward={quest.xpReward} penalty={quest.xpPenalty} compact />
          {quest.deadlineTime && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-brand-cyan" />
              Due {formatTimeShort(quest.deadlineTime)}
            </span>
          )}
          {quest.estimatedMinutes && <span>~{quest.estimatedMinutes} min</span>}
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex shrink-0 items-center gap-2">
        {actionable ? (
          <>
            {quest.status === 'PENDING' && onStart && (
              <button
                onClick={() => runAction('start', onStart)}
                disabled={Boolean(busyAction)}
                className="btn-ghost px-3 py-2 text-xs"
                title="Mark In Progress"
              >
                {busyAction === 'start' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5 text-brand-cyan" />}
                Start
              </button>
            )}
            {onComplete && (
              <button
                onClick={() => runAction('complete', onComplete)}
                disabled={Boolean(busyAction)}
                className="btn-success px-3.5 py-2 text-xs"
              >
                {busyAction === 'complete' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Complete
              </button>
            )}
            {onCancel && (
              <button
                onClick={() => runAction('cancel', onCancel)}
                disabled={Boolean(busyAction)}
                className="rounded-xl border border-white/10 p-2 text-txt-secondary transition hover:border-status-danger/40 hover:text-status-danger"
                title="Cancel quest (0 XP penalty)"
              >
                {busyAction === 'cancel' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Ban className="h-3.5 w-3.5" />}
              </button>
            )}
          </>
        ) : (
          <div className="text-right text-xs font-semibold">
            {quest.xpAwarded > 0 && <XpIndicator amount={quest.xpAwarded} />}
            {quest.xpDeducted > 0 && <XpIndicator amount={-quest.xpDeducted} />}
          </div>
        )}
      </div>
    </div>
  );
}