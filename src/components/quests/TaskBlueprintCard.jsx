import { Clock, Edit3, Eye, Power, ShieldAlert, Swords, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DIFFICULTY_STYLES, formatTimeShort } from '../../utils/formatters';
import XpIndicator from '../player/XpIndicator';

export default function TaskBlueprintCard({ task, onToggleActive, onDelete }) {
  const isNegative = task.taskType === 'NEGATIVE';

  return (
    <div
      className={`glass-card-hover flex flex-col justify-between gap-4 p-5 ${
        isNegative ? 'border-status-danger/25' : 'border-brand-purple/20'
      } ${!task.isActive ? 'opacity-65' : ''}`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold uppercase ${
                isNegative
                  ? 'border-status-danger/40 bg-status-danger/15 text-status-danger'
                  : 'border-brand-purple/40 bg-brand-purple/15 text-brand-purple'
              }`}
            >
              {isNegative ? <ShieldAlert className="h-3 w-3" /> : <Swords className="h-3 w-3" />}
              {isNegative ? 'Not-to-Do' : 'Positive Quest'}
            </span>
            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${DIFFICULTY_STYLES[task.difficulty]}`}>
              {task.difficulty}
            </span>
            <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium text-txt-secondary">
              {task.frequency}
            </span>
          </div>

          <button
            onClick={() => onToggleActive(task)}
            title={task.isActive ? 'Pause quest' : 'Activate quest'}
            className={`rounded-lg border p-1.5 transition ${
              task.isActive
                ? 'border-status-success/40 bg-status-success/10 text-status-success'
                : 'border-white/10 bg-white/[0.04] text-txt-secondary'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
          </button>
        </div>

        <div>
          <Link
            to={`/quests/${task.id}`}
            className="font-display text-base font-bold text-txt-primary transition hover:text-brand-cyan"
          >
            {task.title}
          </Link>
          {task.description && (
            <p className="mt-1 line-clamp-2 text-xs text-txt-secondary">{task.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-txt-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: task.categoryColor }} />
            {task.categoryName}
          </span>
          {task.deadlineTime && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-brand-cyan" />
              {formatTimeShort(task.deadlineTime)}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-3">
        <XpIndicator reward={task.xpReward} penalty={task.xpPenalty} compact />

        <div className="flex items-center gap-1.5">
          <Link
            to={`/quests/${task.id}`}
            className="rounded-lg border border-white/10 p-1.5 text-txt-secondary transition hover:bg-white/10 hover:text-white"
            title="View details"
          >
            <Eye className="h-3.5 w-3.5" />
          </Link>
          <Link
            to={`/quests/${task.id}/edit`}
            className="rounded-lg border border-white/10 p-1.5 text-txt-secondary transition hover:bg-white/10 hover:text-brand-cyan"
            title="Edit quest"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </Link>
          <button
            onClick={() => onDelete(task)}
            className="rounded-lg border border-white/10 p-1.5 text-txt-secondary transition hover:border-status-danger/40 hover:bg-status-danger/10 hover:text-status-danger"
            title="Archive quest (preserves history)"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}