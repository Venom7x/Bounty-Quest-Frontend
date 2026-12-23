import { Loader2, ShieldAlert, Swords } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getTodayIsoDate } from '../../utils/formatters';

export default function QuestForm({
  categories = [],
  initialValues = null,
  isEdit = false,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    taskType: 'POSITIVE',
    categoryId: categories[0]?.id || 1,
    title: '',
    description: '',
    priority: 'MEDIUM',
    difficulty: 'MEDIUM',
    frequency: 'DAILY',
    estimatedMinutes: '',
    xpReward: 50,
    xpPenalty: 25,
    lateRewardMultiplier: 0.5,
    startDate: getTodayIsoDate(),
    endDate: '',
    deadlineTime: '',
    reminderTime: '',
    isActive: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialValues) {
      setForm({
        taskType: initialValues.taskType || 'POSITIVE',
        categoryId: initialValues.categoryId || categories[0]?.id || 1,
        title: initialValues.title || '',
        description: initialValues.description || '',
        priority: initialValues.priority || 'MEDIUM',
        difficulty: initialValues.difficulty || 'MEDIUM',
        frequency: initialValues.frequency || 'DAILY',
        estimatedMinutes: initialValues.estimatedMinutes ?? '',
        xpReward: initialValues.xpReward ?? 50,
        xpPenalty: initialValues.xpPenalty ?? 25,
        lateRewardMultiplier: initialValues.lateRewardMultiplier ?? 0.5,
        startDate: initialValues.startDate || getTodayIsoDate(),
        endDate: initialValues.endDate || '',
        deadlineTime: initialValues.deadlineTime ? initialValues.deadlineTime.slice(0, 5) : '',
        reminderTime: initialValues.reminderTime ? initialValues.reminderTime.slice(0, 5) : '',
        isActive: initialValues.isActive ?? true,
      });
    } else if (categories.length > 0) {
      setForm((prev) => ({ ...prev, categoryId: prev.categoryId || categories[0].id }));
    }
  }, [initialValues, categories]);

  const isNegative = form.taskType === 'NEGATIVE';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        categoryId: Number(form.categoryId),
        title: form.title.trim(),
        description: form.description.trim() || null,
        taskType: form.taskType,
        priority: form.priority,
        difficulty: form.difficulty,
        frequency: form.frequency,
        estimatedMinutes: !isNegative && form.estimatedMinutes !== '' ? Number(form.estimatedMinutes) : null,
        xpReward: Number(form.xpReward),
        xpPenalty: Number(form.xpPenalty),
        lateRewardMultiplier: isNegative ? 0 : Number(form.lateRewardMultiplier),
        startDate: form.startDate,
        endDate: form.endDate || null,
        deadlineTime: !isNegative && form.deadlineTime ? form.deadlineTime : null,
        reminderTime: form.reminderTime || null,
        isActive: Boolean(form.isActive),
      };
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || 'Could not save quest.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-status-danger/40 bg-status-danger/10 px-4 py-3 text-sm text-status-danger">
          {error}
        </div>
      )}

      {/* Task Type Selector */}
      <div>
        <label className="mb-2 block text-xs font-medium text-txt-secondary">Quest Type</label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={isEdit}
            onClick={() => setForm({ ...form, taskType: 'POSITIVE', xpReward: 100, xpPenalty: 50 })}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              !isNegative
                ? 'border-brand-purple bg-brand-purple/15 shadow-glowPurple'
                : 'border-white/10 bg-white/[0.03] opacity-65 hover:opacity-100'
            } ${isEdit ? 'cursor-not-allowed' : ''}`}
          >
            <div className="rounded-xl bg-brand-purple/20 p-2.5 text-brand-purple">
              <Swords className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-white">Positive Quest</p>
              <p className="text-xs text-txt-secondary">Earn XP by completing good habits</p>
            </div>
          </button>

          <button
            type="button"
            disabled={isEdit}
            onClick={() => setForm({ ...form, taskType: 'NEGATIVE', xpReward: 50, xpPenalty: 100 })}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
              isNegative
                ? 'border-status-danger bg-status-danger/15 shadow-glowRed'
                : 'border-white/10 bg-white/[0.03] opacity-65 hover:opacity-100'
            } ${isEdit ? 'cursor-not-allowed' : ''}`}
          >
            <div className="rounded-xl bg-status-danger/20 p-2.5 text-status-danger">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-white">Negative Habit (Not-to-Do)</p>
              <p className="text-xs text-txt-secondary">Earn XP by avoiding; lose XP if performed</p>
            </div>
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">
            {isNegative ? 'Habit Name *' : 'Quest Title *'}
          </label>
          <input
            type="text"
            required
            maxLength={150}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder={isNegative ? 'e.g., Smoking, Endless Social Media Scrolling' : 'e.g., Complete 3 DSA Problems in Java'}
            className="input-glass"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Define clear success criteria or rules..."
            className="input-glass resize-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Category *</label>
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
            className="input-glass"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Frequency *</label>
          <select
            value={form.frequency}
            onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            className="input-glass"
          >
            <option value="DAILY">Daily</option>
            <option value="WEEKLY">Weekly</option>
            {!isNegative && <option value="ONCE">One-Time</option>}
            <option value="CUSTOM">Custom</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Difficulty</label>
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="input-glass"
          >
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
            <option value="EPIC">Epic</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Priority</label>
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            className="input-glass"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>
      </div>

      {/* XP Stakes Configuration & Live Preview */}
      <div className="rounded-2xl border border-white/10 bg-[#090B16]/70 p-4">
        <h4 className="font-display text-sm font-semibold text-white">XP Stakes & Rules</h4>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-status-success">
              {isNegative ? 'Avoidance Reward (+XP) *' : 'Completion Reward (+XP) *'}
            </label>
            <input
              type="number"
              required
              min={0}
              max={5000}
              value={form.xpReward}
              onChange={(e) => setForm({ ...form, xpReward: e.target.value })}
              className="input-glass border-status-success/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-status-danger">
              {isNegative ? 'Performance Penalty (-XP) *' : 'Missed Penalty (-XP) *'}
            </label>
            <input
              type="number"
              required
              min={0}
              max={5000}
              value={form.xpPenalty}
              onChange={(e) => setForm({ ...form, xpPenalty: e.target.value })}
              className="input-glass border-status-danger/30"
            />
          </div>

          {!isNegative && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-txt-secondary">
                Late Reward Multiplier (0–1)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={1}
                value={form.lateRewardMultiplier}
                onChange={(e) => setForm({ ...form, lateRewardMultiplier: e.target.value })}
                className="input-glass"
              />
            </div>
          )}
        </div>

        <p className="mt-3 text-xs text-txt-secondary">
          {isNegative
            ? `Rule preview: Avoiding this habit earns +${form.xpReward || 0} XP. Performing it deducts -${form.xpPenalty || 0} XP.`
            : `Rule preview: Completing on time earns +${form.xpReward || 0} XP (late: +${Math.round(
                (form.xpReward || 0) * (form.lateRewardMultiplier || 0)
              )} XP). Missing before 05:30 AM deducts -${form.xpPenalty || 0} XP.`}
        </p>
      </div>

      {/* Scheduling */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Start Date *</label>
          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="input-glass"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">End Date (optional)</label>
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="input-glass"
          />
        </div>
        {!isNegative && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Deadline Time</label>
            <input
              type="time"
              value={form.deadlineTime}
              onChange={(e) => setForm({ ...form, deadlineTime: e.target.value })}
              className="input-glass"
            />
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Reminder Time</label>
          <input
            type="time"
            value={form.reminderTime}
            onChange={(e) => setForm({ ...form, reminderTime: e.target.value })}
            className="input-glass"
          />
        </div>
        {!isNegative && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Est. Minutes</label>
            <input
              type="number"
              min={1}
              value={form.estimatedMinutes}
              onChange={(e) => setForm({ ...form, estimatedMinutes: e.target.value })}
              placeholder="e.g., 45"
              className="input-glass"
            />
          </div>
        )}
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-txt-primary">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          className="h-4 w-4 rounded accent-brand-purple"
        />
        Quest is Active (automatically spawns in daily/weekly cycles)
      </label>

      <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        )}
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? 'Save Quest Changes' : `Create ${isNegative ? 'Negative Habit' : 'Positive Quest'}`}
        </button>
      </div>
    </form>
  );
}