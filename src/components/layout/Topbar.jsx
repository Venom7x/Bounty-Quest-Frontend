import { Flame, Menu, Plus, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { formatTimeShort } from '../../utils/formatters';

export default function Topbar() {
  const { user, settings } = useAuthStore();
  const { setMobileMenuOpen } = useUiStore();
  const resetTimeLabel = formatTimeShort(settings?.cycleResetTime || '05:30:00');

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#090B16]/80 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="rounded-xl border border-white/10 bg-white/[0.05] p-2 text-txt-primary lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block">
          <p className="text-xs text-txt-secondary">Daily Reset · {resetTimeLabel}</p>
          <p className="font-display text-sm font-semibold text-txt-primary">
            {settings?.timezone || user?.timezone || 'Asia/Kolkata'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <>
            <div className="hidden items-center gap-1.5 rounded-xl border border-status-warning/30 bg-status-warning/10 px-3 py-1.5 text-xs font-semibold text-status-warning sm:flex">
              <Flame className="h-4 w-4" />
              {user.currentStreak}d Streak
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-brand-purple/35 bg-brand-purple/15 px-3 py-1.5 text-xs font-semibold text-txt-primary">
              <Sparkles className="h-3.5 w-3.5 text-brand-cyan" />
              <span>{user.xpBalance} XP</span>
            </div>
          </>
        )}

        <Link to="/quests/new" className="btn-primary px-3.5 py-2 text-xs sm:text-sm">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Quest</span>
        </Link>
      </div>
    </header>
  );
}