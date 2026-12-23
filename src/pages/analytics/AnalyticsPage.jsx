import { BarChart3, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import GlassCard from '../../components/common/GlassCard';
import { ErrorState, LoadingState } from '../../components/common/States';
import { playerService } from '../../services/playerService';
import { getTodayIsoDate, shiftIsoDate } from '../../utils/formatters';

const PRESETS = [
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '3m', label: 'Last 3 Months' },
  { key: '6m', label: 'Last 6 Months' },
  { key: 'custom', label: 'Custom Range' },
];

const TOOLTIP_STYLE = {
  backgroundColor: '#111528',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px',
  color: '#F8FAFC',
  fontSize: '12px',
};

export default function AnalyticsPage() {
  const [range, setRange] = useState('30d');
  const [customStart, setCustomStart] = useState(shiftIsoDate(getTodayIsoDate(), -29));
  const [customEnd, setCustomEnd] = useState(getTodayIsoDate());
  const [granularity, setGranularity] = useState('daily'); // daily | weekly | monthly

  const [productivity, setProductivity] = useState(null);
  const [habits, setHabits] = useState(null);
  const [xpStats, setXpStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params =
        range === 'custom'
          ? { startDate: customStart, endDate: customEnd }
          : { range };

      const prodCall =
        granularity === 'weekly'
          ? playerService.getWeeklyAnalytics(params)
          : granularity === 'monthly'
          ? playerService.getMonthlyAnalytics(params)
          : playerService.getDailyAnalytics(params);

      const [prodRes, habitRes, xpRes] = await Promise.all([
        prodCall,
        playerService.getHabitAnalytics(params),
        playerService.getXpAnalytics(params),
      ]);

      setProductivity(prodRes);
      setHabits(habitRes);
      setXpStats(xpRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [range, customStart, customEnd, granularity]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <BarChart3 className="h-6 w-6 text-brand-cyan" /> Statistics & RPG Analytics
          </h1>
          <p className="text-sm text-txt-secondary">
            Track quest completion rates, negative habit avoidance trends, and XP economy breakdown.
          </p>
        </div>

        {/* Range Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => setRange(p.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                range === p.key
                  ? 'bg-brand-purple text-white shadow-glowPurple'
                  : 'border border-white/10 bg-white/[0.05] text-txt-secondary hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {range === 'custom' && (
        <GlassCard className="flex flex-wrap items-end gap-4 p-4">
          <div>
            <label className="mb-1 block text-xs text-txt-secondary">Start Date</label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="input-glass py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-txt-secondary">End Date</label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="input-glass py-1.5 text-xs"
            />
          </div>
          <button onClick={loadAnalytics} className="btn-primary py-2 text-xs">
            Apply Range
          </button>
        </GlassCard>
      )}

      {loading ? (
        <LoadingState message="Crunching RPG analytics..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadAnalytics} />
      ) : (
        <>
          {/* Top KPI Summary Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <GlassCard className="p-4">
              <p className="text-xs text-txt-secondary">Quest Completion Rate</p>
              <p className="mt-1 font-display text-2xl font-bold text-brand-cyan">
                {productivity.completionRate}%
              </p>
              <p className="mt-1 text-xs text-txt-secondary">
                {productivity.totalPositiveCompleted} completed · {productivity.totalPositiveMissed} missed
              </p>
            </GlassCard>

            <GlassCard className="p-4">
              <p className="text-xs text-txt-secondary">Habit Avoidance Rate</p>
              <p className="mt-1 font-display text-2xl font-bold text-status-success">
                {habits.overallAvoidanceRate}%
              </p>
              <p className="mt-1 text-xs text-txt-secondary">
                {habits.totalAvoided} avoided · {habits.totalPerformed} performed
              </p>
            </GlassCard>

            <GlassCard className="p-4">
              <p className="text-xs text-txt-secondary">Net XP ({xpStats.startDate} – {xpStats.endDate})</p>
              <p
                className={`mt-1 font-display text-2xl font-bold ${
                  xpStats.netXp >= 0 ? 'text-status-success' : 'text-status-danger'
                }`}
              >
                {xpStats.netXp >= 0 ? `+${xpStats.netXp}` : xpStats.netXp} XP
              </p>
              <p className="mt-1 text-xs text-txt-secondary">
                +{xpStats.totalXpEarned} earned / -{xpStats.totalXpLost} lost
              </p>
            </GlassCard>

            <GlassCard className="p-4">
              <p className="text-xs text-txt-secondary">Best Avoidance Streak</p>
              <p className="mt-1 font-display text-2xl font-bold text-brand-purple">
                {habits.bestAvoidanceStreakDays} days
              </p>
              <p className="mt-1 truncate text-xs text-txt-secondary">
                {habits.bestAvoidanceStreakHabit || 'No negative habit streak yet'}
              </p>
            </GlassCard>
          </div>

          {/* XP Economy Breakdown Bar */}
          <GlassCard className="space-y-3">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
              <Sparkles className="h-4 w-4 text-brand-purple" /> XP Source & Penalty Breakdown
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl border border-status-success/25 bg-status-success/[0.06] p-3">
                <p className="text-[11px] text-txt-secondary">Positive Quests</p>
                <p className="mt-1 font-display text-lg font-bold text-status-success">+{xpStats.xpFromPositiveQuests}</p>
              </div>
              <div className="rounded-xl border border-brand-cyan/25 bg-brand-cyan/[0.06] p-3">
                <p className="text-[11px] text-txt-secondary">Habits Avoided</p>
                <p className="mt-1 font-display text-lg font-bold text-brand-cyan">+{xpStats.xpFromAvoidingNegativeHabits}</p>
              </div>
              <div className="rounded-xl border border-brand-purple/25 bg-brand-purple/[0.06] p-3">
                <p className="text-[11px] text-txt-secondary">Achievements</p>
                <p className="mt-1 font-display text-lg font-bold text-brand-purple">+{xpStats.xpFromAchievementsAndBonuses}</p>
              </div>
              <div className="rounded-xl border border-status-danger/25 bg-status-danger/[0.06] p-3">
                <p className="text-[11px] text-txt-secondary">Missed Quests</p>
                <p className="mt-1 font-display text-lg font-bold text-status-danger">-{xpStats.xpLostFromMissedPositiveQuests}</p>
              </div>
              <div className="rounded-xl border border-status-warning/25 bg-status-warning/[0.06] p-3">
                <p className="text-[11px] text-txt-secondary">Habits Performed</p>
                <p className="mt-1 font-display text-lg font-bold text-status-warning">-{xpStats.xpLostFromPerformingNegativeHabits}</p>
              </div>
            </div>
          </GlassCard>

          {/* Chart Row 1: XP Progression (Daily / Weekly / Monthly toggle) + Positive vs Negative Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
                  <TrendingUp className="h-4 w-4 text-brand-cyan" /> XP Progression
                </h2>
                <div className="flex gap-1 rounded-lg bg-white/[0.05] p-0.5 text-[11px]">
                  {['daily', 'weekly', 'monthly'].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGranularity(g)}
                      className={`rounded-md px-2.5 py-1 capitalize transition ${
                        granularity === g ? 'bg-brand-purple text-white' : 'text-txt-secondary hover:text-white'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={productivity.timeline}>
                    <defs>
                      <linearGradient id="xpEarnedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="xpLostGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend />
                    <Area type="monotone" dataKey="xpEarned" name="XP Earned" stroke="#22C55E" fill="url(#xpEarnedGrad)" />
                    <Area type="monotone" dataKey="xpLost" name="XP Lost" stroke="#EF4444" fill="url(#xpLostGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="space-y-4">
              <h2 className="font-display text-base font-bold text-white">Positive vs Negative Activity</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={productivity.timeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend />
                    <Bar dataKey="positiveCompleted" name="Quests Completed" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="negativeAvoided" name="Habits Avoided" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="negativePerformed" name="Habits Performed" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          {/* Chart Row 2: Completion & Avoidance Rate Trends */}
          <GlassCard className="space-y-4">
            <h2 className="font-display text-base font-bold text-white">
              Quest Completion Rate vs Habit Avoidance Trend (%)
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={habits.trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                  <Line type="monotone" dataKey="completionRate" name="Quest Completion %" stroke="#8B5CF6" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="avoidanceRate" name="Habit Avoidance %" stroke="#22C55E" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Negative Habit Per-Habit Table */}
          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
                <ShieldAlert className="h-4 w-4 text-status-danger" /> Negative Habit Analytics Breakdown
              </h2>
              {habits.mostFrequentlyPerformedHabit && (
                <span className="rounded-lg border border-status-danger/35 bg-status-danger/10 px-3 py-1 text-xs text-status-danger">
                  Most Performed: <strong>{habits.mostFrequentlyPerformedHabit}</strong> ({habits.mostPerformedCount}x)
                </span>
              )}
            </div>

            {habits.perHabitBreakdown.length === 0 ? (
              <p className="text-sm text-txt-secondary">No negative habit check-ins recorded in this window.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-txt-secondary">
                    <tr>
                      <th className="py-2.5 pr-4">Habit</th>
                      <th className="py-2.5 pr-4">Avoided</th>
                      <th className="py-2.5 pr-4">Performed</th>
                      <th className="py-2.5 pr-4">Avoidance Rate</th>
                      <th className="py-2.5 pr-4">Current Streak</th>
                      <th className="py-2.5">Best Streak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {habits.perHabitBreakdown.map((h) => (
                      <tr key={h.taskId} className="hover:bg-white/[0.03]">
                        <td className="py-3 pr-4 font-semibold text-white">{h.habitName}</td>
                        <td className="py-3 pr-4 font-semibold text-status-success">{h.avoidedCount}</td>
                        <td className="py-3 pr-4 font-semibold text-status-danger">{h.performedCount}</td>
                        <td className="py-3 pr-4 text-brand-cyan">{h.avoidanceRate}%</td>
                        <td className="py-3 pr-4 text-txt-primary">{h.currentAvoidanceStreak}d</td>
                        <td className="py-3 text-status-warning">{h.longestAvoidanceStreak}d</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </>
      )}
    </div>
  );
}