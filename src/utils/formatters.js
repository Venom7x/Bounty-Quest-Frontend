export function getTodayIsoDate(resetTimeStr = '05:30:00') {
  const [hourStr = '5', minuteStr = '30'] = (resetTimeStr || '05:30:00').split(':');
  const resetHour = Number(hourStr);
  const resetMinute = Number(minuteStr);

  const now = new Date();
  const activeCycleDate = new Date(now);
  const isBeforeReset =
    now.getHours() < resetHour ||
    (now.getHours() === resetHour && now.getMinutes() < resetMinute);

  if (isBeforeReset) {
    activeCycleDate.setDate(activeCycleDate.getDate() - 1);
  }

  const year = activeCycleDate.getFullYear();
  const month = String(activeCycleDate.getMonth() + 1).padStart(2, '0');
  const day = String(activeCycleDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftIsoDate(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function formatTimeShort(timeStr) {
  if (!timeStr) return '—';
  const [h, m] = timeStr.split(':');
  const hour = Number(h);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${m} ${suffix}`;
}

export function formatDateTime(instantStr) {
  if (!instantStr) return '—';
  return new Date(instantStr).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const DIFFICULTY_STYLES = {
  EASY: 'border-status-success/35 bg-status-success/10 text-status-success',
  MEDIUM: 'border-brand-cyan/35 bg-brand-cyan/10 text-brand-cyan',
  HARD: 'border-status-warning/35 bg-status-warning/10 text-status-warning',
  EPIC: 'border-brand-purple/40 bg-brand-purple/15 text-brand-purple',
};

export const PRIORITY_STYLES = {
  LOW: 'text-txt-secondary',
  MEDIUM: 'text-brand-cyan',
  HIGH: 'text-status-warning',
  CRITICAL: 'text-status-danger',
};

export const STATUS_STYLES = {
  PENDING: 'border-white/15 bg-white/[0.06] text-txt-secondary',
  IN_PROGRESS: 'border-brand-cyan/40 bg-brand-cyan/15 text-brand-cyan',
  COMPLETED: 'border-status-success/40 bg-status-success/15 text-status-success',
  MISSED: 'border-status-danger/40 bg-status-danger/15 text-status-danger',
  CANCELLED: 'border-white/10 bg-white/[0.04] text-txt-secondary line-through',
  RESOLVED: 'border-brand-purple/40 bg-brand-purple/15 text-brand-purple',
  AVOIDED: 'border-status-success/40 bg-status-success/15 text-status-success',
  PERFORMED: 'border-status-danger/40 bg-status-danger/15 text-status-danger',
  EXCUSED: 'border-status-warning/40 bg-status-warning/15 text-status-warning',
};

export function formatCycleWindow(resetTimeStr = '05:30:00') {
  const [hStr = '5', mStr = '30', sStr = '0'] = (resetTimeStr || '05:30:00').split(':');
  const startHour = Number(hStr);
  const startMin = Number(mStr);
  const startSec = Number(sStr);

  const startLabel = formatTimeShort(
    `${String(startHour).padStart(2, '0')}:${String(startMin).padStart(2, '0')}`
  );

  const totalSeconds = (startHour * 3600 + startMin * 60 + startSec - 1 + 86400) % 86400;
  const endHour = Math.floor(totalSeconds / 3600);
  const endMin = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const endSec = String(totalSeconds % 60).padStart(2, '0');
  const endSuffix = endHour >= 12 ? 'PM' : 'AM';
  const endH12 = endHour % 12 || 12;

  return `${startLabel} – ${endH12}:${endMin}:${endSec} ${endSuffix}`;
}