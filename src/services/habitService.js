import api from './api';

export const habitService = {
  submitCheckin: (taskId, payload) =>
    api.post(`/habits/${taskId}/checkin`, payload).then((r) => r.data),
  getCheckins: (date) =>
    api.get('/habits/checkins', { params: date ? { date } : {} }).then((r) => r.data),
  getHabitHistory: (taskId) => api.get(`/habits/${taskId}/history`).then((r) => r.data),
  correctCheckin: (checkinId, payload) =>
    api.put(`/habits/checkins/${checkinId}`, payload).then((r) => r.data),
};