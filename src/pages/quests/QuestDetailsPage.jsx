// src/pages/quests/QuestDetailsPage.jsx
import { ArrowLeft, Calendar, Clock, Edit3, ShieldAlert, Swords, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import { ErrorState, LoadingState } from '../../components/common/States';
import XpIndicator from '../../components/player/XpIndicator';
import { habitService } from '../../services/habitService';
import { questService } from '../../services/questService';
import { useUiStore } from '../../store/uiStore';
import { DIFFICULTY_STYLES, STATUS_STYLES, formatDateTime, formatTimeShort } from '../../utils/formatters';

export default function QuestDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addToast = useUiStore((s) => s.addToast);

  const [task, setTask] = useState(null);
  const [habitHistory, setHabitHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    questService
      .getTaskById(id)
      .then(async (t) => {
        setTask(t);
        if (t.taskType === 'NEGATIVE') {
          const hist = await habitService.getHabitHistory(t.id);
          setHabitHistory(hist);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Loading quest details..." />;
  if (error) return <ErrorState message={error} />;

  const isNegative = task.taskType === 'NEGATIVE';

  const handleArchive = async () => {
    if (!window.confirm('Archive this quest? Historical XP and streaks remain untouched.')) return;
    await questService.deleteTask(task.id);
    addToast({ type: 'success', title: 'Quest Archived', message: task.title });
    navigate('/quests');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/quests" className="inline-flex items-center gap-1.5 text-xs text-txt-secondary hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to All Quests
      </Link>

      <GlassCard className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-xs font-bold uppercase ${
                  isNegative
                    ? 'border-status-danger/40 bg-status-danger/15 text-status-danger'
                    : 'border-brand-purple/40 bg-brand-purple/15 text-brand-purple'
                }`}
              >
                {isNegative ? <ShieldAlert className="h-3.5 w-3.5" /> : <Swords className="h-3.5 w-3.5" />}
                {isNegative ? 'Negative Habit' : 'Positive Quest'}
              </span>
              <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${DIFFICULTY_STYLES[task.difficulty]}`}>
                {task.difficulty}
              </span>
              <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-xs text-txt-secondary">
                {task.frequency}
              </span>
              <span className={`text-xs font-semibold ${task.isActive ? 'text-status-success' : 'text-txt-secondary'}`}>
                · {task.isActive ? 'Active' : 'Paused'}
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold text-white">{task.title}</h1>
            <p className="text-sm text-txt-secondary">{task.description || 'No description provided.'}</p>
          </div>

          <div className="flex shrink-0 gap-2">
            <Link to={`/quests/${task.id}/edit`} className="btn-ghost text-xs">
              <Edit3 className="h-4 w-4" /> Edit
            </Link>
            <button onClick={handleArchive} className="btn-danger text-xs">
              <Trash2 className="h-4 w-4" /> Archive
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-[#090B16]/70 p-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-txt-secondary">XP Stakes</p>
            <div className="mt-1.5">
              <XpIndicator reward={task.xpReward} penalty={task.xpPenalty} />
            </div>
          </div>
          <div>
            <p className="text-xs text-txt-secondary">Category</p>
            <p className="mt-1.5 text-sm font-semibold text-white">{task.categoryName}</p>
          </div>
          <div>
            <p className="text-xs text-txt-secondary">Schedule Window</p>
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-white">
              <Calendar className="h-3.5 w-3.5 text-brand-cyan" />
              {task.startDate} {task.endDate ? `to ${task.endDate}` : '(Ongoing)'}
            </p>
          </div>
          <div>
            <p className="text-xs text-txt-secondary">Deadline / Reminder</p>
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-white">
              <Clock className="h-3.5 w-3.5 text-brand-purple" />
              {formatTimeShort(task.deadlineTime || task.reminderTime)}
            </p>
          </div>
        </div>
      </GlassCard>

      {isNegative && (
        <GlassCard className="space-y-4">
          <h2 className="font-display text-lg font-bold text-white">Historical Habit Check-Ins</h2>
          {habitHistory.length === 0 ? (
            <p className="text-sm text-txt-secondary">No check-in history logged yet for this habit.</p>
          ) : (
            <div className="space-y-2">
              {habitHistory.map((h) => (
                <div
                  key={h.checkinId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-white">{h.scheduledDate}</span>
                    {h.checkedAt && <span className="ml-2 text-txt-secondary">({formatDateTime(h.checkedAt)})</span>}
                    {h.notes && <p className="mt-1 italic text-txt-secondary">“{h.notes}”</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-md border px-2 py-0.5 font-semibold ${STATUS_STYLES[h.checkinStatus]}`}>
                      {h.checkinStatus}
                    </span>
                    {h.xpAwarded > 0 && <XpIndicator amount={h.xpAwarded} />}
                    {h.xpDeducted > 0 && <XpIndicator amount={-h.xpDeducted} />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      )}
    </div>
  );
}