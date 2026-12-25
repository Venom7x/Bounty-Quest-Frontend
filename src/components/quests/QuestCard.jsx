import { Check, Clock, Pencil, Play, RotateCcw, Timer, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  DIFFICULTY_STYLES,
  PRIORITY_STYLES,
  STATUS_STYLES,
  formatTimeShort,
  getTodayIsoDate,
} from '../../utils/formatters';

export default function QuestCard({ quest, onStart, onComplete, onCancel, onUndo }) {
  const settings = useAuthStore((s) => s.settings);
  const currentCycleDate = getTodayIsoDate(settings?.cycleResetTime);
  const isCurrentCycle = !quest.scheduledDate || quest.scheduledDate === currentCycleDate;
  const isActionable = quest.status === 'PENDING' || quest.status === 'IN_PROGRESS';
  const canUndo = quest.status === 'COMPLETED' && isCurrentCycle && Boolean(onUndo);

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-brand-purple/35 hover:bg-white/[0.06]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                STATUS_STYLES[quest.status] || STATUS_STYLES.PENDING
              }`}
            >
              {quest.status.replace('_', ' ')}
            </span>

            {quest.difficulty && (
              <span
                className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${
                  DIFFICULTY_STYLES[quest.difficulty] || DIFFICULTY_STYLES.MEDIUM
                }`}
              >
                {quest.difficulty}
              </span>
            )}

            {quest.categoryName && (
              <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium text-txt-secondary">
                {quest.categoryName}
              </span>
            )}

            {quest.priority && (
              <span className={`text-[10px] font-bold uppercase ${PRIORITY_STYLES[quest.priority] || ''}`}>
                {quest.priority}
              </span>
            )}
          </div>

          <h3
            className={`font-display text-sm font-bold text-white sm:text-base ${
              quest.status === 'COMPLETED' || quest.status === 'CANCELLED'
                ? 'text-txt-secondary line-through'
                : ''
            }`}
          >
            {quest.title}
          </h3>

          {quest.description && (
            <p className="line-clamp-2 text-xs text-txt-secondary">{quest.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <span className="font-semibold text-status-success">+{quest.xpReward} XP</span>
            <span className="font-semibold text-status-danger">-{quest.xpPenalty} XP miss</span>

            {quest.deadlineTime && (
              <span className="inline-flex items-center gap-1 text-status-warning">
                <Clock className="h-3.5 w-3.5" />
                Due {formatTimeShort(quest.deadlineTime)}
              </span>
            )}

            {quest.estimatedMinutes && (
              <span className="inline-flex items-center gap-1 text-txt-secondary">
                <Timer className="h-3.5 w-3.5" />
                {quest.estimatedMinutes}m
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          {isActionable && (
            <>
              {quest.status === 'PENDING' && onStart && (
                <button
                  type="button"
                  onClick={() => onStart(quest)}
                  className="btn-ghost px-3 py-1.5 text-xs"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start
                </button>
              )}

              {onComplete && (
                <button
                  type="button"
                  onClick={() => onComplete(quest)}
                  className="btn-success px-3 py-1.5 text-xs"
                >
                  <Check className="h-3.5 w-3.5" />
                  Complete
                </button>
              )}

              {onCancel && (
                <button
                  type="button"
                  onClick={() => onCancel(quest)}
                  className="btn-ghost px-2.5 py-1.5 text-xs text-txt-secondary hover:text-status-danger"
                  title="Cancel today without XP penalty"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </button>
              )}
            </>
          )}

          {canUndo && (
            <button
              type="button"
              onClick={() => onUndo(quest)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-status-warning/35 bg-status-warning/10 px-3 py-1.5 text-xs font-semibold text-status-warning transition hover:bg-status-warning/20"
              title="Undo completion and reverse XP"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
          )}

          <Link
            to={`/quests/${quest.taskId}/edit`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-txt-secondary transition hover:border-brand-cyan/40 hover:bg-white/[0.08] hover:text-white"
            title="Edit quest"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>
        </div>
      </div>
    </div>
  );
}