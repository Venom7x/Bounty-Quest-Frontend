import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import GlassCard from '../../components/common/GlassCard';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States';
import XpIndicator from '../../components/player/XpIndicator';
import { playerService } from '../../services/playerService';
import { questService } from '../../services/questService';
import { STATUS_STYLES, getTodayIsoDate } from '../../utils/formatters';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getCurrentYearMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftYearMonth(ym, deltaMonths) {
  const [y, m] = ym.split('-').map(Number);
  const dt = new Date(y, m - 1 + deltaMonths, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export default function CalendarPage() {
  const [month, setMonth] = useState(getCurrentYearMonth());
  const [cells, setCells] = useState([]);
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [error, setError] = useState('');

  const [selectedDate, setSelectedDate] = useState(getTodayIsoDate());
  const [dayQuests, setDayQuests] = useState([]);
  const [loadingDay, setLoadingDay] = useState(false);

  const loadMonth = useCallback(async () => {
    setLoadingMonth(true);
    setError('');
    try {
      const data = await playerService.getCalendar(month);
      setCells(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMonth(false);
    }
  }, [month]);

  const loadSelectedDay = useCallback(async (isoDate) => {
    if (!isoDate) return;
    setLoadingDay(true);
    try {
      const data = await questService.getDailyQuests(isoDate);
      setDayQuests(data);
    } catch {
      setDayQuests([]);
    } finally {
      setLoadingDay(false);
    }
  }, []);

  useEffect(() => {
    loadMonth();
  }, [loadMonth]);

  useEffect(() => {
    loadSelectedDay(selectedDate);
  }, [selectedDate, loadSelectedDay]);

  const cellByDate = useMemo(() => {
    const map = {};
    cells.forEach((c) => {
      map[c.date] = c;
    });
    return map;
  }, [cells]);

  const calendarGrid = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const firstDayIndex = new Date(y, m - 1, 1).getDay();
    const daysInMonth = new Date(y, m, 0).getDate();

    const slots = [];
    for (let i = 0; i < firstDayIndex; i++) slots.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      slots.push({ day, iso, activity: cellByDate[iso] || null });
    }
    return slots;
  }, [month, cellByDate]);

  const selectedActivity = cellByDate[selectedDate] || null;
  const positiveDayItems = dayQuests.filter((q) => q.taskType === 'POSITIVE');
  const negativeDayItems = dayQuests.filter((q) => q.taskType === 'NEGATIVE');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <CalendarIcon className="h-6 w-6 text-brand-purple" /> Calendar & Daily History
          </h1>
          <p className="text-sm text-txt-secondary">
            Inspect historical quest performance, habit discipline, and daily XP snapshots.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setMonth(shiftYearMonth(month, -1))} className="btn-ghost px-3 py-2 text-xs">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[150px] text-center font-display text-sm font-bold text-white">
            {formatMonthLabel(month)}
          </span>
          <button onClick={() => setMonth(shiftYearMonth(month, 1))} className="btn-ghost px-3 py-2 text-xs">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-txt-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-status-success" /> Positive Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-status-danger" /> Positive Missed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-cyan" /> Negative Avoided
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-status-warning" /> Negative Performed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Flame className="h-3.5 w-3.5 text-status-success" /> Successful Streak Day
        </span>
      </div>

      {loadingMonth ? (
        <LoadingState message="Loading monthly history..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadMonth} />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Calendar Grid */}
          <GlassCard className="xl:col-span-7">
            <div className="mb-3 grid grid-cols-7 gap-2 text-center text-xs font-semibold text-txt-secondary">
              {WEEKDAYS.map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarGrid.map((slot, idx) => {
                if (!slot) return <div key={`empty-${idx}`} className="h-20 rounded-xl bg-transparent" />;
                const act = slot.activity;
                const isSelected = slot.iso === selectedDate;
                const isToday = slot.iso === getTodayIsoDate();

                return (
                  <button
                    key={slot.iso}
                    onClick={() => setSelectedDate(slot.iso)}
                    className={`flex h-20 flex-col justify-between rounded-xl border p-2 text-left transition ${
                      isSelected
                        ? 'border-brand-purple bg-brand-purple/20 shadow-glowPurple'
                        : act?.successfulDay
                        ? 'border-status-success/35 bg-status-success/[0.06] hover:border-status-success/60'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isToday ? 'text-brand-cyan' : 'text-txt-primary'}`}>
                        {slot.day}
                      </span>
                      {act?.successfulDay && <Flame className="h-3 w-3 text-status-success" />}
                    </div>

                    {act && (
                      <div className="space-y-1">
                        <div className="flex flex-wrap gap-1">
                          {act.positiveCompleted > 0 && <span className="h-2 w-2 rounded-full bg-status-success" />}
                          {act.positiveMissed > 0 && <span className="h-2 w-2 rounded-full bg-status-danger" />}
                          {act.negativeAvoided > 0 && <span className="h-2 w-2 rounded-full bg-brand-cyan" />}
                          {act.negativePerformed > 0 && <span className="h-2 w-2 rounded-full bg-status-warning" />}
                        </div>
                        <p
                          className={`truncate text-[10px] font-bold ${
                            act.netXp >= 0 ? 'text-status-success' : 'text-status-danger'
                          }`}
                        >
                          {act.netXp >= 0 ? `+${act.netXp}` : act.netXp} XP
                        </p>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </GlassCard>

          {/* Selected Day Historical Breakdown */}
          <GlassCard className="space-y-4 xl:col-span-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">{selectedDate}</h2>
                <p className="text-xs text-txt-secondary">
                  {selectedActivity
                    ? `Net XP: ${selectedActivity.netXp >= 0 ? '+' : ''}${selectedActivity.netXp} (+${selectedActivity.xpEarned} / -${selectedActivity.xpLost})`
                    : 'Live or unsettled cycle'}
                </p>
              </div>
              {selectedActivity?.successfulDay && (
                <span className="rounded-lg border border-status-success/40 bg-status-success/15 px-2.5 py-1 text-xs font-semibold text-status-success">
                  Streak Day
                </span>
              )}
            </div>

            {loadingDay ? (
              <LoadingState message={`Loading ${selectedDate}...`} />
            ) : dayQuests.length === 0 ? (
              <EmptyState
                icon={CalendarIcon}
                title="No quests recorded"
                description={`No quest occurrences exist for ${selectedDate}.`}
              />
            ) : (
              <div className="max-h-[460px] space-y-4 overflow-y-auto pr-1">
                {positiveDayItems.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-purple">
                      Positive Quests ({positiveDayItems.length})
                    </h3>
                    {positiveDayItems.map((q) => (
                      <div
                        key={q.occurrenceId}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-white">
                            {q.status === 'COMPLETED' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-status-success" />
                            ) : q.status === 'MISSED' ? (
                              <XCircle className="h-3.5 w-3.5 shrink-0 text-status-danger" />
                            ) : null}
                            {q.title}
                          </p>
                          <span className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLES[q.status]}`}>
                            {q.status}
                          </span>
                        </div>
                        <div>
                          {q.xpAwarded > 0 && <XpIndicator amount={q.xpAwarded} />}
                          {q.xpDeducted > 0 && <XpIndicator amount={-q.xpDeducted} />}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {negativeDayItems.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-status-danger">
                      Negative Habits ({negativeDayItems.length})
                    </h3>
                    {negativeDayItems.map((h) => (
                      <div
                        key={h.occurrenceId}
                        className="flex items-center justify-between rounded-xl border border-status-danger/20 bg-status-danger/[0.04] px-3.5 py-2.5"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-white">
                            {h.checkinStatus === 'AVOIDED' ? (
                              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-status-success" />
                            ) : (
                              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-status-danger" />
                            )}
                            {h.title}
                          </p>
                          <span
                            className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                              STATUS_STYLES[h.checkinStatus || 'PENDING']
                            }`}
                          >
                            {h.checkinStatus || 'PENDING'}
                          </span>
                        </div>
                        <div>
                          {h.xpAwarded > 0 && <XpIndicator amount={h.xpAwarded} />}
                          {h.xpDeducted > 0 && <XpIndicator amount={-h.xpDeducted} />}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}