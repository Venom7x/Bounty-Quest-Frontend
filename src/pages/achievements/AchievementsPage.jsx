import { Award, CheckCircle2, Lock, ShieldCheck, Sparkles, Swords, Trophy } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import GlassCard from '../../components/common/GlassCard';
import { ErrorState, LoadingState } from '../../components/common/States';
import { playerService } from '../../services/playerService';
import { formatDateTime } from '../../utils/formatters';

const TYPE_ICONS = {
  POSITIVE: Swords,
  NEGATIVE: ShieldCheck,
  GENERAL: Sparkles,
};

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [onlyUnlocked, setOnlyUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAchievements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await playerService.getAchievements();
      setAchievements(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalBonusEarned = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + (a.xpBonus || 0), 0);

  const filtered = useMemo(() => {
    return achievements.filter((a) => {
      const matchType = typeFilter === 'ALL' || a.achievementType === typeFilter;
      const matchLock = !onlyUnlocked || a.unlocked;
      return matchType && matchLock;
    });
  }, [achievements, typeFilter, onlyUnlocked]);

  if (loading) return <LoadingState message="Loading guild achievements..." />;
  if (error) return <ErrorState message={error} onRetry={loadAchievements} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <Trophy className="h-6 w-6 text-status-warning" /> Achievements & Milestones
          </h1>
          <p className="text-sm text-txt-secondary">
            Unlock badges through positive streaks, negative habit mastery, and rank ascensions.
          </p>
        </div>

        <div className="flex gap-3">
          <GlassCard className="px-4 py-2.5 text-center">
            <p className="text-[11px] text-txt-secondary">Unlocked</p>
            <p className="font-display text-lg font-bold text-status-warning">
              {unlockedCount} / {achievements.length}
            </p>
          </GlassCard>
          <GlassCard className="px-4 py-2.5 text-center">
            <p className="text-[11px] text-txt-secondary">Bonus XP Earned</p>
            <p className="font-display text-lg font-bold text-status-success">+{totalBonusEarned} XP</p>
          </GlassCard>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap gap-2">
          {['ALL', 'POSITIVE', 'NEGATIVE', 'GENERAL'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                typeFilter === t
                  ? 'bg-brand-purple text-white shadow-glowPurple'
                  : 'bg-white/[0.05] text-txt-secondary hover:text-white'
              }`}
            >
              {t === 'ALL' ? 'All Badges' : t}
            </button>
          ))}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-txt-secondary">
          <input
            type="checkbox"
            checked={onlyUnlocked}
            onChange={(e) => setOnlyUnlocked(e.target.checked)}
            className="h-4 w-4 rounded accent-brand-purple"
          />
          Show unlocked only
        </label>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((ach) => {
          const TypeIcon = TYPE_ICONS[ach.achievementType] || Award;
          return (
            <div
              key={ach.id}
              className={`glass-card flex flex-col justify-between gap-4 p-5 transition ${
                ach.unlocked
                  ? 'border-status-warning/45 bg-status-warning/[0.06] shadow-lg'
                  : 'opacity-65'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                    ach.unlocked
                      ? 'border-status-warning/50 bg-status-warning/20 text-status-warning'
                      : 'border-white/10 bg-white/[0.05] text-txt-secondary'
                  }`}
                >
                  {ach.unlocked ? <TypeIcon className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-display text-base font-bold text-white">{ach.name}</h3>
                    {ach.unlocked && <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />}
                  </div>
                  <p className="mt-1 text-xs text-txt-secondary">{ach.description}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-semibold uppercase text-txt-secondary">
                  {ach.achievementType}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-status-success">+{ach.xpBonus} XP</span>
                  {ach.unlocked && (
                    <span className="text-[11px] text-txt-secondary">{formatDateTime(ach.unlockedAt)}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}