import api from './api';

export const questService = {
  getCategories: () => api.get('/categories').then((r) => r.data),
  createCategory: (payload) => api.post('/categories', payload).then((r) => r.data),

  getTasks: (type) => api.get('/tasks', { params: type ? { type } : {} }).then((r) => r.data),
  getTaskById: (id) => api.get(`/tasks/${id}`).then((r) => r.data),
  createTask: (payload) => api.post('/tasks', payload).then((r) => r.data),
  updateTask: (id, payload) => api.put(`/tasks/${id}`, payload).then((r) => r.data),
  toggleTaskStatus: (id, isActive) =>
    api.patch(`/tasks/${id}/status`, { isActive }).then((r) => r.data),
  deleteTask: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),

  getDailyQuests: (date) =>
    api.get('/quests/daily', { params: date ? { date } : {} }).then((r) => r.data),
  getWeeklyQuests: (date) =>
    api.get('/quests/weekly', { params: date ? { date } : {} }).then((r) => r.data),
  createDailyQuest: (payload) => api.post('/quests/daily', payload).then((r) => r.data),
  startQuest: (occurrenceId) => api.patch(`/quests/${occurrenceId}/start`).then((r) => r.data),
  completeQuest: (occurrenceId) =>
    api.patch(`/quests/${occurrenceId}/complete`).then((r) => r.data),
  completeQuest: (occurrenceId) =>
    api.patch(`/quests/${occurrenceId}/complete`).then((res) => res.data),

  undoCompleteQuest: (occurrenceId) =>
    api.patch(`/quests/${occurrenceId}/undo`).then((res) => res.data),

  cancelQuest: (occurrenceId) =>
    api.patch(`/quests/${occurrenceId}/cancel`).then((res) => res.data),

};