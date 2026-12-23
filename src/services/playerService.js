import api from './api';

export const playerService = {
  getDashboard: () => api.get('/dashboard').then((r) => r.data),
  getProfile: () => api.get('/player/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/player/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.patch('/player/password', payload).then((r) => r.data),
  getXpHistory: (page = 0, size = 20) =>
    api.get('/player/xp-history', { params: { page, size } }).then((r) => r.data),
  getLevel: () => api.get('/player/level').then((r) => r.data),
  getStreaks: () => api.get('/player/streaks').then((r) => r.data),
  getCalendar: (month) =>
    api.get('/calendar', { params: month ? { month } : {} }).then((r) => r.data),

  getSettings: () => api.get('/settings').then((r) => r.data),
  updateSettings: (payload) => api.put('/settings', payload).then((r) => r.data),

  getAchievements: () => api.get('/achievements').then((r) => r.data),
  getUnlockedAchievements: () => api.get('/achievements/unlocked').then((r) => r.data),

  getDailyAnalytics: (params) => api.get('/analytics/daily', { params }).then((r) => r.data),
  getWeeklyAnalytics: (params) => api.get('/analytics/weekly', { params }).then((r) => r.data),
  getMonthlyAnalytics: (params) => api.get('/analytics/monthly', { params }).then((r) => r.data),
  getHabitAnalytics: (params) => api.get('/analytics/habits', { params }).then((r) => r.data),
  getXpAnalytics: (params) => api.get('/analytics/xp', { params }).then((r) => r.data),
};