import { create } from 'zustand';
import { playLevelUpSound } from '../utils/sound';
import { useAuthStore } from './authStore';

let toastCounter = 0;

export const useUiStore = create((set, get) => ({
  sidebarCollapsed: false,
  mobileMenuOpen: false,
  toasts: [],
  levelUpModal: null, // { previousLevel, newLevel, previousRank, newRank, xpIntoCurrentLevel, xpRequiredForNextLevel }

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),

  addToast: ({ type = 'info', title, message, duration = 4000 }) => {
    const id = ++toastCounter;
    set((s) => ({ toasts: [...s.toasts, { id, type, title, message }] }));
    if (duration > 0) {
      setTimeout(() => get().removeToast(id), duration);
    }
  },

  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  closeLevelUpModal: () => set({ levelUpModal: null }),

  /**
   * Call after any quest completion or negative habit check-in/correction.
   * Updates player XP in authStore, shows green/red XP toast, and fires Level-Up modal or Level-Down alert.
   */
  handleXpFeedback: (xpResult, fallbackTitle) => {
    if (!xpResult) return;
    const auth = useAuthStore.getState();
    auth.syncFromXpResult(xpResult);

    if (xpResult.applied && xpResult.actualXpDelta !== 0) {
      const gained = xpResult.actualXpDelta > 0;
      get().addToast({
        type: gained ? 'success' : 'danger',
        title: fallbackTitle || (gained ? 'XP Earned!' : 'XP Deducted'),
        message: `${gained ? '+' : ''}${xpResult.actualXpDelta} XP (Balance: ${xpResult.newXpBalance} XP)`,
      });
    }

    if (xpResult.levelEvent === 'UP') {
      if (auth.settings?.soundEnabled !== false) {
        playLevelUpSound();
      }
      set({ levelUpModal: xpResult });
    } else if (xpResult.levelEvent === 'DOWN') {
      get().addToast({
        type: 'warning',
        title: `Level Decreased to Level ${xpResult.newLevel}`,
        message: `Rank: ${xpResult.newRank}. Complete quests to climb back up!`,
        duration: 6000,
      });
    }
  },
}));