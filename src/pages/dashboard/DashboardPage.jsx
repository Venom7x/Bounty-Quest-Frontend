import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  ShieldAlert,
  Sparkles,
  Swords,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States';
import StreakCalendarStrip from '../../components/dashboard/StreakCalendarStrip';
import WeeklyProductivityChart from '../../components/dashboard/WeeklyProductivityChart';
import HabitCard from '../../components/habits/HabitCard';
import HabitCorrectionModal from '../../components/habits/HabitCorrectionModal';
import LevelProgressBar from '../../components/player/LevelProgressBar';
import XpIndicator from '../../components/player/XpIndicator';
import QuestCard from '../../components/quests/QuestCard';
import { habitService } from '../../services/habitService';
import { playerService } from '../../services/playerService';
import { questService } from '../../services/questService';
import { useUiStore } from '../../store/uiStore';
import { formatDateTime, formatTimeShort } from '../../utils/formatters';


export default function DashboardPage() {
  const settings = useAuthStore((s) => s.settings);
  const resetTimeLabel = formatTimeShort(settings?.cycleResetTime || '05:30:00');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [correctionTarget, setCorrectionTarget] = useState(null);

  const { addToast, handleXpFeedback } = useUiStore();

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const res = await playerService.getDashboard();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleStartQuest = async (quest) => {
    await questService.startQuest(quest.occurrenceId);
    addToast({ type: 'info', title: 'Quest Started', message: quest.title });
    await loadDashboard();
  };

  const handleCompleteQuest = async (quest) => {
    try {
      const res = await questService.completeQuest(quest.occurrenceId);
      handleXpFeedback(res.xpResult, `Completed: ${quest.title}`);
      await loadDashboard();
    } catch (err) {
      addToast({ type: 'danger', title: 'Action Failed', message: err.message });
    }
  };

  const handleCancelQuest = async (quest) => {
    try {
      await questService.cancelQuest(quest.occurrenceId);
      addToast({ type: 'info', title: 'Quest Cancelled', message: 'No XP penalty applied.' });
      await loadDashboard();
    } catch (err) {
      addToast({ type: 'danger', title: 'Action Failed', message: err.message });
    }
  };

  const handleUndoQuest = async (quest) => {
    try {
      const res = await questService.undoCompleteQuest(quest.occurrenceId);
      if (res?.xpResult) {
        handleXpFeedback(res.xpResult, `Undid completion: ${quest.title}`);
      } else {
        addToast({ type: 'info', title: 'Quest Reopened', message: quest.title });
      }
      await loadDashboard();
    } catch (err) {
      addToast({ type: 'danger', title: 'Undo Failed', message: err.message });
    }
  };
  const handleHabitCheckin = async (item, status) => {
    try {
      const res = await habitService.submitCheckin(item.taskId, {
        status,
        date: item.scheduledDate,
      });
      handleXpFeedback(res.xpResult, `${item.title}: ${status}`);
      await loadDashboard();
    } catch (err) {
      addToast({ type: 'danger', title: 'Check-In Failed', message: err.message });
    }
  };

  const handleConfirmCorrection = async (checkinId, payload) => {
    try {
      const res = await habitService.correctCheckin(checkinId, payload);
      handleXpFeedback(res.xpResult, `Check-in corrected to ${payload.newStatus}`);
      await loadDashboard();
    } catch (err) {
      addToast({ type: 'danger', title: 'Correction Failed', message: err.message });
    }
  };

  if (loading) return <LoadingState message="Loading your RPG command center..." />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  const { player, todayStats, positiveQuests, negativeHabits, upcomingDeadlines, weeklyProductivity, streakCalendar, recentTransactions, recentAchievements } = data;

  return (
    <div className="space-y-6">
      {/* Row 1: Component 1 (Player Profile Card) + Component 2 (Level Progression) + Component 6 (Today's Completion %) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassCard className="lg:col-span-5">
          <div className="flex items-center gap-4">
            <img
              src={player.avatarUrl}
              alt={player.username}
              className="h-16 w-16 rounded-2xl border-2 border-brand-purple/60 bg-[#090B16] shadow-glowPurple"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-xl font-bold text-white">{player.username}</h1>
                <span className="rounded-lg border border-brand-cyan/40 bg-brand-cyan/15 px-2 py-0.5 text-xs font-bold text-brand-cyan">
                  {player.rankName}
                </span>
              </div>
              <p className="mt-1 text-xs text-txt-secondary">Active Cycle: {data.currentCycleDate}</p>
              <div className="mt-2.5 flex flex-wrap gap-3 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-status-warning">
                  <Flame className="h-3.5 w-3.5" />
                  Streak: {player.currentStreak}d
                </span>
                <span className="text-txt-secondary">Best: {player.longestStreak}d</span>
                <span className="font-semibold text-brand-purple">{player.xpBalance} Total XP</span>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-txt-secondary">Level Progression</span>
            <span className="font-display text-sm font-bold text-brand-cyan">LVL {player.currentLevel}</span>
          </div>
          <div className="my-3">
            <LevelProgressBar
              level={player.currentLevel}
              rankName={player.rankName}
              xpIntoLevel={player.xpIntoCurrentLevel}
              xpRequired={player.xpRequiredForNextLevel}
              progressPercent={player.levelProgressPercent}
            />
          </div>
          <div className="flex justify-between text-xs text-txt-secondary">
            <span>Lifetime Earned: <strong className="text-status-success">+{player.lifetimeXpEarned}</strong></span>
            <span>Lifetime Lost: <strong className="text-status-danger">-{player.lifetimeXpLost}</strong></span>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col items-center justify-center text-center lg:col-span-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-txt-secondary">Today Done</span>
          <div className="mt-2 font-display text-3xl font-bold text-brand-cyan">
            {Math.round(todayStats.todayCompletionPercent)}%
          </div>
          <p className="mt-1 text-xs text-txt-secondary">
            {todayStats.completedPositiveQuests} / {todayStats.totalPositiveQuests} Quests
          </p>
        </GlassCard>
      </div>

      {/* Row 2: Component 3 (Daily Quest Overview & Daily Statistics) */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <GlassCard className="p-4">
          <p className="text-xs text-txt-secondary">Positive Quests</p>
          <p className="mt-1 font-display text-2xl font-bold text-white">
            {todayStats.completedPositiveQuests}
            <span className="text-sm font-normal text-txt-secondary"> / {todayStats.totalPositiveQuests}</span>
          </p>
          <p className="mt-1 text-xs text-status-danger">Missed: {todayStats.missedPositiveQuests}</p>
        </GlassCard>

        <GlassCard className="p-4">
          <p className="text-xs text-txt-secondary">Negative Habits</p>
          <p className="mt-1 font-display text-2xl font-bold text-status-success">
            {todayStats.avoidedNegativeHabits}
            <span className="text-sm font-normal text-txt-secondary"> / {todayStats.totalNegativeHabits} avoided</span>
          </p>
          <p className="mt-1 text-xs text-status-danger">Performed: {todayStats.performedNegativeHabits}</p>
        </GlassCard>

        <GlassCard className="p-4">
          <p className="text-xs text-txt-secondary">Daily XP Earned / Lost</p>
          <div className="mt-1.5 flex items-center gap-2 font-display text-lg font-bold">
            <span className="text-status-success">+{todayStats.dailyXpEarned}</span>
            <span className="text-txt-secondary">/</span>
            <span className="text-status-danger">-{todayStats.dailyXpDeducted}</span>
          </div>
          <p className="mt-1 text-xs text-txt-secondary">Current {resetTimeLabel} cycle</p>
        </GlassCard>

        <GlassCard className="p-4">
          <p className="text-xs text-txt-secondary">Today’s Net XP</p>
          <p
            className={`mt-1 font-display text-2xl font-bold ${todayStats.netXpChange >= 0 ? 'text-status-success' : 'text-status-danger'
              }`}
          >
            {todayStats.netXpChange >= 0 ? `+${todayStats.netXpChange}` : todayStats.netXpChange} XP
          </p>
          <p className="mt-1 text-xs text-txt-secondary">Live ledger balance</p>
        </GlassCard>
      </div>

      {/* Row 3: Component 4 (Positive Quest Section) + Component 5 (Negative Habit Tracking Section) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Swords className="h-5 w-5 text-brand-purple" />
              <h2 className="font-display text-lg font-bold text-white">Today’s Positive Quests</h2>
            </div>
            <Link to="/quests/daily" className="text-xs font-medium text-brand-cyan hover:underline">
              View All
            </Link>
          </div>

          {positiveQuests.length === 0 ? (
            <EmptyState
              icon={Swords}
              title="No positive quests today"
              description="Create a quest to start earning XP and climbing ranks."
              action={
                <Link to="/quests/new" className="btn-primary text-xs">
                  <Plus className="h-4 w-4" /> Create Quest
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {positiveQuests.map((q) => (
                <QuestCard
                  key={q.occurrenceId}
                  quest={q}
                  onStart={handleStartQuest}
                  onComplete={handleCompleteQuest}
                  onCancel={handleCancelQuest}
                  onUndo={handleUndoQuest}
                />
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="space-y-4 border-status-danger/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-status-danger" />
              <h2 className="font-display text-lg font-bold text-white">Negative Habits (Not-to-Do)</h2>
            </div>
            <Link to="/habits" className="text-xs font-medium text-brand-cyan hover:underline">
              Manage Habits
            </Link>
          </div>

          {negativeHabits.length === 0 ? (
            <EmptyState
              icon={ShieldAlert}
              title="No negative habits tracked"
              description="Track unwanted habits like smoking or doomscrolling to earn avoidance XP."
              action={
                <Link to="/quests/new" className="btn-danger text-xs">
                  <Plus className="h-4 w-4" /> Add Negative Habit
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {negativeHabits.map((h) => (
                <HabitCard
                  key={h.occurrenceId}
                  item={h}
                  onCheckin={handleHabitCheckin}
                  onOpenCorrection={setCorrectionTarget}
                />
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Row 4: Component 7 (Weekly Productivity Chart) + Component 11 (Upcoming Deadlines) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-brand-cyan" />
              <h2 className="font-display text-lg font-bold text-white">Weekly Productivity (XP)</h2>
            </div>
            <Link to="/analytics" className="text-xs font-medium text-brand-cyan hover:underline">
              Full Analytics
            </Link>
          </div>
          <WeeklyProductivityChart data={weeklyProductivity} />
        </GlassCard>

        <GlassCard className="lg:col-span-4">
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-status-warning" />
            <h2 className="font-display text-lg font-bold text-white">Upcoming Deadlines</h2>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <p className="text-xs text-txt-secondary">No pending quests with deadlines remaining today.</p>
          ) : (
            <div className="space-y-2.5">
              {upcomingDeadlines.map((q) => (
                <div
                  key={q.occurrenceId}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-sm font-medium text-txt-primary">{q.title}</p>
                    <p className="text-xs text-status-warning">Due {formatTimeShort(q.deadlineTime)}</p>
                  </div>
                  <XpIndicator amount={q.xpReward} />
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Row 5: Component 8 (Recent XP Transactions) + Component 9 (Recent Achievements) + Component 10 (Daily Streak Calendar) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-purple" />
              <h2 className="font-display text-base font-bold text-white">Recent XP Transactions</h2>
            </div>
            <Link to="/xp-history" className="text-xs text-brand-cyan hover:underline">
              Ledger
            </Link>
          </div>
          {recentTransactions.length === 0 ? (
            <p className="text-xs text-txt-secondary">No XP transactions yet.</p>
          ) : (
            <div className="space-y-2">
              {recentTransactions.slice(0, 6).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-medium text-txt-primary">{tx.description}</p>
                    <p className="text-[11px] text-txt-secondary">{formatDateTime(tx.createdAt)}</p>
                  </div>
                  <XpIndicator amount={tx.xpAmount} />
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-status-warning" />
              <h2 className="font-display text-base font-bold text-white">Achievements</h2>
            </div>
            <Link to="/achievements" className="text-xs text-brand-cyan hover:underline">
              All
            </Link>
          </div>
          {recentAchievements.length === 0 ? (
            <p className="text-xs text-txt-secondary">Complete your first quest or avoid a negative habit to unlock your first badge.</p>
          ) : (
            <div className="space-y-2.5">
              {recentAchievements.map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-center gap-3 rounded-xl border border-status-warning/25 bg-status-warning/[0.06] p-2.5"
                >
                  <div className="rounded-lg bg-status-warning/20 p-2 text-status-warning">
                    <Award className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">{ach.name}</p>
                    <p className="text-[11px] text-status-success">+{ach.xpBonus} XP Bonus</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-status-success" />
              <h2 className="font-display text-base font-bold text-white">30-Day Streak Calendar</h2>
            </div>
            <Link to="/calendar" className="text-xs text-brand-cyan hover:underline">
              Open
            </Link>
          </div>
          <StreakCalendarStrip days={streakCalendar} />
        </GlassCard>
      </div>

      <HabitCorrectionModal
        target={correctionTarget}
        onClose={() => setCorrectionTarget(null)}
        onConfirm={handleConfirmCorrection}
      />
    </div>
  );
}