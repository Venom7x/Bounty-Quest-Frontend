import { create } from 'zustand';
import { TOKEN_STORAGE_KEY } from '../services/api';
import { authService } from '../services/authService';
import { playerService } from '../services/playerService';

export const useAuthStore = create((set, get) => ({
  token: localStorage.getItem(TOKEN_STORAGE_KEY),
  user: null,
  settings: null,
  isAuthenticated: Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),
  isHydrating: Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),

  hydrateSession: async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      set({ token: null, user: null, settings: null, isAuthenticated: false, isHydrating: false });
      return;
    }
    set({ isHydrating: true });
    try {
      const [profile, settings] = await Promise.all([
        authService.getMe(),
        playerService.getSettings().catch(() => null),
      ]);
      set({ token, user: profile, settings, isAuthenticated: true, isHydrating: false });
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      set({ token: null, user: null, settings: null, isAuthenticated: false, isHydrating: false });
    }
  },

  login: async (credentials) => {
    const authData = await authService.login(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, authData.token);
    set({ token: authData.token, isAuthenticated: true });
    await get().hydrateSession();
    return authData;
  },

  register: async (payload) => {
    const authData = await authService.register(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, authData.token);
    set({ token: authData.token, isAuthenticated: true });
    await get().hydrateSession();
    return authData;
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session regardless of network failure
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      set({ token: null, user: null, settings: null, isAuthenticated: false, isHydrating: false });
    }
  },

  refreshProfile: async () => {
    const profile = await playerService.getProfile();
    set({ user: profile });
    return profile;
  },

  setSettings: (settings) => set({ settings }),

  syncFromXpResult: (xpResult) => {
    const current = get().user;
    if (!current || !xpResult) return;
    const progressPercent = xpResult.xpRequiredForNextLevel
      ? Math.min(100, Math.round((xpResult.xpIntoCurrentLevel * 10000) / xpResult.xpRequiredForNextLevel) / 100)
      : current.levelProgressPercent;

    set({
      user: {
        ...current,
        currentLevel: xpResult.newLevel,
        rankName: xpResult.newRank,
        xpBalance: xpResult.newXpBalance,
        xpIntoCurrentLevel: xpResult.xpIntoCurrentLevel,
        xpRequiredForNextLevel: xpResult.xpRequiredForNextLevel,
        levelProgressPercent: progressPercent,
      },
    });
  },
}));