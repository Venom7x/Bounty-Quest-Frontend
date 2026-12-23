import { CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import GlassCard from '../../components/common/GlassCard';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States';
import QuestCard from '../../components/quests/QuestCard';
import { questService } from '../../services/questService';
import { useUiStore } from '../../store/uiStore';
import { getTodayIsoDate, shiftIsoDate } from '../../utils/formatters';

export default function WeeklyQuestsPage() {
  const [anchorDate, setAnchorDate] = useState(getTodayIsoDate());
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const handleXpFeedback = useUiStore((s) => s.handleXpFeedback);

  const loadWeekly = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await questService.getWeeklyQuests(anchorDate);
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [anchorDate]);

  useEffect(() => {
    loadWeekly();
  }, [loadWeekly]);

  const groupedByDate = useMemo(() => {
    const map = {};
    items.forEach((item) => {
      if (!map[item.scheduledDate]) map[item.scheduledDate] = [];
      map[item.scheduledDate].push(item);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [items]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <CalendarRange className="h-6 w-6 text-brand-cyan" /> Weekly Quest Board
          </h1>
          <p className="text-sm text-txt-secondary">Monday–Sunday schedule overview around {anchorDate}</p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setAnchorDate(shiftIsoDate(anchorDate, -7))} className="btn-ghost px-3 py-2 text-xs">
            <ChevronLeft className="h-4 w-4" /> Prev Week
          </button>
          <button onClick={() => setAnchorDate(getTodayIsoDate())} className="btn-ghost px-3 py-2 text-xs">
            This Week
          </button>
          <button onClick={() => setAnchorDate(shiftIsoDate(anchorDate, 7))} className="btn-ghost px-3 py-2 text-xs">
            Next Week <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading weekly quest schedule..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadWeekly} />
      ) : groupedByDate.length === 0 ? (
        <EmptyState
          icon={CalendarRange}
          title="No quest occurrences this week"
          description="Daily and weekly quests spawn automatically each cycle."
        />
      ) : (
        <div className="space-y-5">
          {groupedByDate.map(([dateKey, dayItems]) => (
            <GlassCard key={dateKey} className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <h2 className="font-display text-sm font-bold text-brand-cyan">{dateKey}</h2>
                <span className="text-xs text-txt-secondary">{dayItems.length} occurrences</span>
              </div>
              {dayItems.map((occ) => (
                <QuestCard
                  key={occ.occurrenceId}
                  quest={occ}
                  onComplete={
                    occ.taskType === 'POSITIVE'
                      ? async (item) => {
                          const res = await questService.completeQuest(item.occurrenceId);
                          handleXpFeedback(res.xpResult, `Completed: ${item.title}`);
                          await loadWeekly();
                        }
                      : undefined
                  }
                />
              ))}
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}