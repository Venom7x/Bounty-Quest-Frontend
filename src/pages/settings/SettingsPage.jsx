import { Loader2, Save, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import GlassCard from '../../components/common/GlassCard';
import { ErrorState, LoadingState } from '../../components/common/States';
import { playerService } from '../../services/playerService';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';

export default function SettingsPage() {
  const { setSettings, refreshProfile } = useAuthStore();
  const addToast = useUiStore((s) => s.addToast);

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    playerService
      .getSettings()
      .then((data) =>
        setForm({
          ...data,
          cycleResetTime: data.cycleResetTime ? data.cycleResetTime.slice(0, 5) : '05:30',
        })
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Loading settings..." />;
  if (error) return <ErrorState message={error} />;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        dailyGoal: Number(form.dailyGoal),
        cycleResetTime: form.cycleResetTime.length === 5 ? `${form.cycleResetTime}:00` : form.cycleResetTime,
      };
      const updated = await playerService.updateSettings(payload);
      setSettings(updated);
      await refreshProfile();
      addToast({ type: 'success', title: 'Settings Saved', message: 'Daily cycle and RPG preferences updated.' });
    } catch (err) {
      addToast({ type: 'danger', title: 'Save Failed', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
          <Settings className="h-6 w-6 text-brand-cyan" /> Game & Cycle Settings
        </h1>
        <p className="text-sm text-txt-secondary">
          Configure daily streak rules, missing negative-habit check-in behavior, and audio alerts.
        </p>
      </div>

      <GlassCard>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-txt-secondary">Timezone</label>
              <select
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                className="input-glass"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-txt-secondary">Daily Cycle Reset Time</label>
              <input
                type="time"
                value={form.cycleResetTime}
                onChange={(e) => setForm({ ...form, cycleResetTime: e.target.value })}
                className="input-glass"
              />
            </div>
          </div>

          {/* Daily Streak Goal */}
          <div>
            <div className="mb-2 flex justify-between text-xs">
              <span className="text-txt-secondary">Daily Positive Quest Completion Goal (for Streak)</span>
              <span className="font-bold text-brand-cyan">{form.dailyGoal}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={form.dailyGoal}
              onChange={(e) => setForm({ ...form, dailyGoal: Number(e.target.value) })}
              className="w-full accent-brand-purple"
            />
          </div>

          {/* Missing Negative Habit Check-In Policy */}
          <div>
            <label className="mb-1.5 block text-xs text-txt-secondary">
              Missing Negative Habit Check-In Policy (at 05:30 AM Cutoff)
            </label>
            <select
              value={form.missingCheckinPolicy}
              onChange={(e) => setForm({ ...form, missingCheckinPolicy: e.target.value })}
              className="input-glass"
            >
              <option value="NO_ACTION">NO_ACTION (Default — 0 XP, leave unresolved for manual check-in)</option>
              <option value="EXCUSED">EXCUSED (0 XP, mark excused)</option>
              <option value="AUTO_AVOIDED">AUTO_AVOIDED (Grant avoidance XP if not reported)</option>
              <option value="AUTO_PERFORMED">AUTO_PERFORMED (Strict mode — apply penalty if missed)</option>
            </select>
          </div>

          {/* Toggles */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#090B16]/70 p-4 text-sm">
            <label className="flex cursor-pointer items-center justify-between">
              <div>
                <p className="font-medium text-white">Strict Negative Habit Streak Rule</p>
                <p className="text-xs text-txt-secondary">Performing any negative habit breaks your daily streak.</p>
              </div>
              <input
                type="checkbox"
                checked={form.strictNegativeStreak}
                onChange={(e) => setForm({ ...form, strictNegativeStreak: e.target.checked })}
                className="h-4 w-4 accent-brand-purple"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between border-t border-white/10 pt-3">
              <div>
                <p className="font-medium text-white">Level-Up Sound Effects</p>
                <p className="text-xs text-txt-secondary">Play RPG chime when leveling up.</p>
              </div>
              <input
                type="checkbox"
                checked={form.soundEnabled}
                onChange={(e) => setForm({ ...form, soundEnabled: e.target.checked })}
                className="h-4 w-4 accent-brand-purple"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between border-t border-white/10 pt-3">
              <div>
                <p className="font-medium text-white">Quest & Habit Reminders</p>
                <p className="text-xs text-txt-secondary">Enable daily check-in and deadline reminders.</p>
              </div>
              <input
                type="checkbox"
                checked={form.notificationEnabled}
                onChange={(e) => setForm({ ...form, notificationEnabled: e.target.checked })}
                className="h-4 w-4 accent-brand-purple"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Settings
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}