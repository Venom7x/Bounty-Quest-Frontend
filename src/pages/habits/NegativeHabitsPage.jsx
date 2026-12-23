import { ChevronLeft, ChevronRight, Plus, ShieldAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import Modal from '../../components/common/Modal';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States';
import HabitCard from '../../components/habits/HabitCard';
import HabitCorrectionModal from '../../components/habits/HabitCorrectionModal';
import XpIndicator from '../../components/player/XpIndicator';
import TaskBlueprintCard from '../../components/quests/TaskBlueprintCard';
import { habitService } from '../../services/habitService';
import { questService } from '../../services/questService';
import { useUiStore } from '../../store/uiStore';
import { STATUS_STYLES, formatDateTime, getTodayIsoDate, shiftIsoDate } from '../../utils/formatters';

export default function NegativeHabitsPage() {
  const [date, setDate] = useState(getTodayIsoDate());
  const [checkins, setCheckins] = useState([]);
  const [blueprints, setBlueprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [correctionTarget, setCorrectionTarget] = useState(null);
  const [historyModal, setHistoryModal] = useState({ open: false, title: '', rows: [] });

  const { addToast, handleXpFeedback } = useUiStore();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Trigger daily materialization when inspecting today, then fetch checkins + habit blueprints
      if (date === getTodayIsoDate()) {
        await questService.getDailyQuests(date);
      }
      const [checkinData, habitTasks] = await Promise.all([
        habitService.getCheckins(date),
        questService.getTasks('NEGATIVE'),
      ]);
      setCheckins(checkinData);
      setBlueprints(habitTasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCheckin = async (item, status) => {
    try {
      const res = await habitService.submitCheckin(item.taskId, {
        status,
        date: item.scheduledDate || date,
      });
      handleXpFeedback(res.xpResult, `${item.habitName || item.title}: ${status}`);
      await loadData();
    } catch (err) {
      addToast({ type: 'danger', title: 'Check-In Failed', message: err.message });
    }
  };

  const handleConfirmCorrection = async (checkinId, payload) => {
    try {
      const res = await habitService.correctCheckin(checkinId, payload);
      handleXpFeedback(res.xpResult, `Habit check-in corrected to ${payload.newStatus}`);
      await loadData();
    } catch (err) {
      addToast({ type: 'danger', title: 'Correction Failed', message: err.message });
    }
  };

  const handleOpenHistory = async (taskId, title) => {
    try {
      const rows = await habitService.getHabitHistory(taskId);
      setHistoryModal({ open: true, title, rows });
    } catch (err) {
      addToast({ type: 'danger', title: 'Failed to load history', message: err.message });
    }
  };

  const avoidedCount = checkins.filter((c) => c.checkinStatus === 'AVOIDED').length;
  const performedCount = checkins.filter((c) => c.checkinStatus === 'PERFORMED').length;
  const pendingCount = checkins.filter((c) => c.checkinStatus === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <ShieldAlert className="h-6 w-6 text-status-danger" /> Negative Habits (Not-to-Do)
          </h1>
          <p className="text-sm text-txt-secondary">
            Avoid destructive habits to earn discipline XP. Missing check-ins are never auto-penalized by default.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#111528] p-1">
            <button onClick={() => setDate(shiftIsoDate(date, -1))} className="rounded-lg p-1.5 hover:bg-white/10">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent px-2 text-xs font-semibold text-white outline-none"
            />
            <button onClick={() => setDate(shiftIsoDate(date, 1))} className="rounded-lg p-1.5 hover:bg-white/10">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Link to="/quests/new" className="btn-danger text-xs">
            <Plus className="h-4 w-4" /> New Negative Habit
          </Link>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-3 gap-4">
        <GlassCard className="p-4 text-center">
          <p className="text-xs text-txt-secondary">Avoided</p>
          <p className="mt-1 font-display text-2xl font-bold text-status-success">{avoidedCount}</p>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <p className="text-xs text-txt-secondary">Performed</p>
          <p className="mt-1 font-display text-2xl font-bold text-status-danger">{performedCount}</p>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <p className="text-xs text-txt-secondary">Pending Check-In</p>
          <p className="mt-1 font-display text-2xl font-bold text-status-warning">{pendingCount}</p>
        </GlassCard>
      </div>

      {loading ? (
        <LoadingState message="Loading negative habit check-ins..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <>
          <GlassCard className="space-y-3 border-status-danger/25">
            <h2 className="font-display text-lg font-bold text-white">Daily Check-Ins ({date})</h2>
            {checkins.length === 0 ? (
              <EmptyState
                icon={ShieldAlert}
                title="No negative habit check-ins for this date"
                description="Add a Not-to-Do habit to begin tracking your self-control."
              />
            ) : (
              checkins.map((item) => (
                <HabitCard
                  key={item.checkinId}
                  item={item}
                  onCheckin={handleCheckin}
                  onOpenCorrection={setCorrectionTarget}
                  onViewHistory={handleOpenHistory}
                />
              ))
            )}
          </GlassCard>

          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-white">Configured Not-to-Do Habits</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {blueprints.map((task) => (
                <TaskBlueprintCard
                  key={task.id}
                  task={task}
                  onToggleActive={async (t) => {
                    await questService.toggleTaskStatus(t.id, !t.isActive);
                    await loadData();
                  }}
                  onDelete={async (t) => {
                    if (!window.confirm(`Archive "${t.title}"? Past habit check-ins will be kept.`)) return;
                    await questService.deleteTask(t.id);
                    await loadData();
                  }}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {/* Controlled Correction Modal */}
      <HabitCorrectionModal
        target={correctionTarget}
        onClose={() => setCorrectionTarget(null)}
        onConfirm={handleConfirmCorrection}
      />

      {/* Per-Habit History Modal */}
      <Modal
        isOpen={historyModal.open}
        onClose={() => setHistoryModal({ open: false, title: '', rows: [] })}
        title={`Habit History: ${historyModal.title}`}
        maxWidth="max-w-xl"
      >
        {historyModal.rows.length === 0 ? (
          <p className="text-sm text-txt-secondary">No historical records yet.</p>
        ) : (
          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {historyModal.rows.map((r) => (
              <div
                key={r.checkinId}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-white">{r.scheduledDate}</p>
                  <p className="text-[11px] text-txt-secondary">
                    {r.checkedAt ? formatDateTime(r.checkedAt) : 'Not checked in'}
                    {r.revisionCount > 1 ? ` · Corrected (${r.revisionCount - 1}x)` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-md border px-2 py-0.5 font-semibold ${STATUS_STYLES[r.checkinStatus]}`}>
                    {r.checkinStatus}
                  </span>
                  {r.xpAwarded > 0 && <XpIndicator amount={r.xpAwarded} />}
                  {r.xpDeducted > 0 && <XpIndicator amount={-r.xpDeducted} />}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}