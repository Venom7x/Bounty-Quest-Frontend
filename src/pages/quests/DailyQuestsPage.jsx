import { ChevronLeft, ChevronRight, Flame, Plus, ShieldAlert, Swords } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import GlassCard from '../../components/common/GlassCard';
import Modal from '../../components/common/Modal';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States';
import HabitCard from '../../components/habits/HabitCard';
import HabitCorrectionModal from '../../components/habits/HabitCorrectionModal';
import QuestCard from '../../components/quests/QuestCard';
import { habitService } from '../../services/habitService';
import { questService } from '../../services/questService';
import { useUiStore } from '../../store/uiStore';
import { getTodayIsoDate, shiftIsoDate } from '../../utils/formatters';
import { useAuthStore } from '../../store/authStore';
import { formatCycleWindow, getTodayIsoDate, shiftIsoDate } from '../../utils/formatters';
  
export default function DailyQuestsPage() {
  const settings = useAuthStore((s) => s.settings);
  const resetTime = settings?.cycleResetTime || '05:30:00';
  const cycleWindowLabel = formatCycleWindow(resetTime);
  const [date, setDate] = useState(() => getTodayIsoDate(resetTime));
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickOpen, setQuickOpen] = useState(false);
  const [correctionTarget, setCorrectionTarget] = useState(null);
  const [quickForm, setQuickForm] = useState({
    categoryId: 1,
    title: '',
    xpReward: 50,
    xpPenalty: 25,
    difficulty: 'MEDIUM',
    priority: 'MEDIUM',
    deadlineTime: '',
  });
  
  const { addToast, handleXpFeedback } = useUiStore();

  const loadDaily = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [questsData, catData] = await Promise.all([
        questService.getDailyQuests(date),
        categories.length ? Promise.resolve(categories) : questService.getCategories(),
      ]);
      setItems(questsData);
      if (!categories.length) {
        setCategories(catData);
        if (catData[0]) setQuickForm((f) => ({ ...f, categoryId: catData[0].id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [date, categories]);

  useEffect(() => {
    loadDaily();
  }, [date]);

  const positive = items.filter((i) => i.taskType === 'POSITIVE');
  const negative = items.filter((i) => i.taskType === 'NEGATIVE');

  const handleQuickCreate = async (e) => {
    e.preventDefault();
    try {
      await questService.createDailyQuest({
        categoryId: Number(quickForm.categoryId),
        title: quickForm.title.trim(),
        difficulty: quickForm.difficulty,
        priority: quickForm.priority,
        xpReward: Number(quickForm.xpReward),
        xpPenalty: Number(quickForm.xpPenalty),
        scheduledDate: date,
        deadlineTime: quickForm.deadlineTime || null,
      });
      setQuickOpen(false);
      setQuickForm((f) => ({ ...f, title: '', deadlineTime: '' }));
      addToast({ type: 'success', title: 'Daily Quest Added', message: `Scheduled for ${date}` });
      await loadDaily();
    } catch (err) {
      addToast({ type: 'danger', title: 'Creation Failed', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <Flame className="h-6 w-6 text-brand-purple" /> Daily Quests
          </h1>
          <p className="text-sm text-txt-secondary">{cycleWindowLabel} cycle evaluation</p>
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

          <button onClick={() => setQuickOpen(true)} className="btn-primary text-xs">
            <Plus className="h-4 w-4" /> Quick Daily Quest
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingState message={`Loading cycle ${date}...`} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDaily} />
      ) : (
        <div className="space-y-6">
          <GlassCard className="space-y-3">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
              <Swords className="h-4 w-4 text-brand-purple" /> Positive Quests ({positive.length})
            </h2>
            {positive.length === 0 ? (
              <EmptyState icon={Swords} title="No positive quests on this date" />
            ) : (
              positive.map((q) => (
                <QuestCard
                  key={q.occurrenceId}
                  quest={q}
                  onStart={async (item) => {
                    await questService.startQuest(item.occurrenceId);
                    await loadDaily();
                  }}
                  onComplete={async (item) => {
                    const res = await questService.completeQuest(item.occurrenceId);
                    handleXpFeedback(res.xpResult, `Completed: ${item.title}`);
                    await loadDaily();
                  }}
                  onCancel={async (item) => {
                    await questService.cancelQuest(item.occurrenceId);
                    addToast({ type: 'info', title: 'Quest Cancelled', message: '0 XP penalty.' });
                    await loadDaily();
                  }}
                />
              ))
            )}
          </GlassCard>

          <GlassCard className="space-y-3 border-status-danger/20">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
              <ShieldAlert className="h-4 w-4 text-status-danger" /> Negative Habits ({negative.length})
            </h2>
            {negative.length === 0 ? (
              <EmptyState icon={ShieldAlert} title="No negative habits on this date" />
            ) : (
              negative.map((h) => (
                <HabitCard
                  key={h.occurrenceId}
                  item={h}
                  onCheckin={async (item, status) => {
                    const res = await habitService.submitCheckin(item.taskId, { status, date: item.scheduledDate });
                    handleXpFeedback(res.xpResult, `${item.title}: ${status}`);
                    await loadDaily();
                  }}
                  onOpenCorrection={setCorrectionTarget}
                />
              ))
            )}
          </GlassCard>
        </div>
      )}

      {/* Quick Daily Quest Modal */}
      <Modal isOpen={quickOpen} onClose={() => setQuickOpen(false)} title={`Add One-Time Quest (${date})`}>
        <form onSubmit={handleQuickCreate} className="space-y-4">
          <input
            type="text"
            required
            value={quickForm.title}
            onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })}
            placeholder="Quest title (e.g., Finish Spring Security lab)"
            className="input-glass"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={quickForm.categoryId}
              onChange={(e) => setQuickForm({ ...quickForm, categoryId: Number(e.target.value) })}
              className="input-glass"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={quickForm.difficulty}
              onChange={(e) => setQuickForm({ ...quickForm, difficulty: e.target.value })}
              className="input-glass"
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
              <option value="EPIC">Epic</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-[11px] text-status-success">+XP Reward</label>
              <input
                type="number"
                min={0}
                value={quickForm.xpReward}
                onChange={(e) => setQuickForm({ ...quickForm, xpReward: e.target.value })}
                className="input-glass"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-status-danger">-XP Penalty</label>
              <input
                type="number"
                min={0}
                value={quickForm.xpPenalty}
                onChange={(e) => setQuickForm({ ...quickForm, xpPenalty: e.target.value })}
                className="input-glass"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-txt-secondary">Deadline</label>
              <input
                type="time"
                value={quickForm.deadlineTime}
                onChange={(e) => setQuickForm({ ...quickForm, deadlineTime: e.target.value })}
                className="input-glass"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setQuickOpen(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Add Quest</button>
          </div>
        </form>
      </Modal>

      <HabitCorrectionModal
        target={correctionTarget}
        onClose={() => setCorrectionTarget(null)}
        onConfirm={async (checkinId, payload) => {
          const res = await habitService.correctCheckin(checkinId, payload);
          handleXpFeedback(res.xpResult, `Corrected to ${payload.newStatus}`);
          await loadDaily();
        }}
      />
    </div>
  );
}