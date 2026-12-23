import { Flame, KeyRound, Loader2, Save, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import GlassCard from '../../components/common/GlassCard';
import { LoadingState } from '../../components/common/States';
import LevelProgressBar from '../../components/player/LevelProgressBar';
import { playerService } from '../../services/playerService';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { formatDateTime } from '../../utils/formatters';

const AVATAR_PRESETS = ['Arjun', 'Mira', 'Valkyrie', 'Shadow', 'Paladin', 'Nova'];

export default function ProfilePage() {
  const { user, refreshProfile } = useAuthStore();
  const addToast = useUiStore((s) => s.addToast);

  const [profileForm, setProfileForm] = useState({ username: '', avatarUrl: '', timezone: 'Asia/Kolkata' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [streaks, setStreaks] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        username: user.username || '',
        avatarUrl: user.avatarUrl || '',
        timezone: user.timezone || 'Asia/Kolkata',
      });
    }
    playerService.getStreaks().then(setStreaks).catch(() => null);
  }, [user]);

  if (!user) return <LoadingState message="Loading adventurer profile..." />;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await playerService.updateProfile(profileForm);
      await refreshProfile();
      addToast({ type: 'success', title: 'Profile Updated', message: 'Your adventurer profile has been saved.' });
    } catch (err) {
      addToast({ type: 'danger', title: 'Update Failed', message: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await playerService.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      addToast({ type: 'success', title: 'Password Changed', message: 'Your password was updated securely.' });
    } catch (err) {
      addToast({ type: 'danger', title: 'Password Error', message: err.message });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
        <User className="h-6 w-6 text-brand-purple" /> Adventurer Profile
      </h1>

      {/* Progression Summary */}
      <GlassCard className="space-y-5">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <img
            src={profileForm.avatarUrl || user.avatarUrl}
            alt={user.username}
            className="h-20 w-20 rounded-2xl border-2 border-brand-purple bg-[#090B16] shadow-glowPurple"
          />
          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-bold text-white">{user.username}</h2>
              <span className="rounded-lg border border-brand-cyan/40 bg-brand-cyan/15 px-2.5 py-0.5 text-xs font-bold text-brand-cyan">
                LVL {user.currentLevel} · {user.rankName}
              </span>
            </div>
            <p className="text-xs text-txt-secondary">
              {user.email} · Joined {formatDateTime(user.joinedAt)}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-status-warning">
                <Flame className="h-4 w-4" /> Current Streak: {user.currentStreak}d (Best: {user.longestStreak}d)
              </span>
              {streaks && (
                <span className="text-brand-cyan">
                  Weekly Consistency: <strong>{streaks.weeklyConsistencyScore}%</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        <LevelProgressBar
          level={user.currentLevel}
          rankName={user.rankName}
          xpIntoLevel={user.xpIntoCurrentLevel}
          xpRequired={user.xpRequiredForNextLevel}
          progressPercent={user.levelProgressPercent}
        />
      </GlassCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Edit Profile Form */}
        <GlassCard>
          <h2 className="mb-4 font-display text-lg font-bold text-white">Profile Identity</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-txt-secondary">Username</label>
              <input
                type="text"
                required
                minLength={3}
                value={profileForm.username}
                onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                className="input-glass"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-txt-secondary">Avatar URL</label>
              <input
                type="url"
                value={profileForm.avatarUrl}
                onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value })}
                className="input-glass"
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {AVATAR_PRESETS.map((seed) => {
                  const url = `https://api.dicebear.com/9.x/adventurer/svg?seed=${seed}`;
                  return (
                    <button
                      key={seed}
                      type="button"
                      onClick={() => setProfileForm({ ...profileForm, avatarUrl: url })}
                      className="rounded-lg border border-white/10 bg-white/[0.04] p-1 transition hover:border-brand-purple"
                      title={`Use ${seed} avatar`}
                    >
                      <img src={url} alt={seed} className="h-8 w-8 rounded-md" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-txt-secondary">Timezone</label>
              <select
                value={profileForm.timezone}
                onChange={(e) => setProfileForm({ ...profileForm, timezone: e.target.value })}
                className="input-glass"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
              </select>
            </div>

            <button type="submit" disabled={savingProfile} className="btn-primary w-full">
              {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Profile
            </button>
          </form>
        </GlassCard>

        {/* Change Password Form */}
        <GlassCard>
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
            <KeyRound className="h-5 w-5 text-brand-cyan" /> Security & Password
          </h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-txt-secondary">Current Password</label>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="input-glass"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-txt-secondary">New Password (min 8 characters)</label>
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="input-glass"
              />
            </div>
            <button type="submit" disabled={savingPassword} className="btn-ghost w-full border-brand-cyan/40 text-brand-cyan">
              {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Update Password
            </button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}