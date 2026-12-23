import { Plus, Search, Swords } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States';
import TaskBlueprintCard from '../../components/quests/TaskBlueprintCard';
import { questService } from '../../services/questService';
import { useUiStore } from '../../store/uiStore';

export default function AllQuestsPage({ lockedType = null }) {
  const [tasks, setTasks] = useState([]);
  const [filterType, setFilterType] = useState(lockedType || 'ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const addToast = useUiStore((s) => s.addToast);

  const loadTasks = useCallback(async () => {
    setError('');
    try {
      const data = await questService.getTasks(lockedType || undefined);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [lockedType]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      const matchesType = filterType === 'ALL' || t.taskType === filterType;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || t.title.toLowerCase().includes(q) || (t.categoryName || '').toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [tasks, filterType, search]);

  const handleToggleActive = async (task) => {
    try {
      await questService.toggleTaskStatus(task.id, !task.isActive);
      addToast({
        type: 'info',
        title: task.isActive ? 'Quest Paused' : 'Quest Activated',
        message: task.title,
      });
      await loadTasks();
    } catch (err) {
      addToast({ type: 'danger', title: 'Update Failed', message: err.message });
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Archive "${task.title}"? Past XP and calendar history will be preserved.`)) return;
    try {
      await questService.deleteTask(task.id);
      addToast({ type: 'success', title: 'Quest Archived', message: 'Historical records remain intact.' });
      await loadTasks();
    } catch (err) {
      addToast({ type: 'danger', title: 'Delete Failed', message: err.message });
    }
  };

  if (loading) return <LoadingState message="Loading quest log..." />;
  if (error) return <ErrorState message={error} onRetry={loadTasks} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            {lockedType === 'POSITIVE' ? 'Positive Quests' : 'All Quests & Habits'}
          </h1>
          <p className="text-sm text-txt-secondary">
            Manage recurring blueprints, XP stakes, and active status.
          </p>
        </div>
        <Link to="/quests/new" className="btn-primary">
          <Plus className="h-4 w-4" /> Create Quest
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        {!lockedType && (
          <div className="flex gap-2">
            {['ALL', 'POSITIVE', 'NEGATIVE'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  filterType === type
                    ? 'bg-brand-purple text-white shadow-glowPurple'
                    : 'bg-white/[0.05] text-txt-secondary hover:text-white'
                }`}
              >
                {type === 'ALL' ? 'All' : type === 'POSITIVE' ? 'Positive' : 'Negative'}
              </button>
            ))}
          </div>
        )}

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-txt-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quests or category..."
            className="input-glass py-2 pl-9 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Swords}
          title="No matching quests"
          description="Create a new positive quest or negative habit to populate your guild board."
          action={
            <Link to="/quests/new" className="btn-primary text-xs">
              <Plus className="h-4 w-4" /> Create Quest
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((task) => (
            <TaskBlueprintCard
              key={task.id}
              task={task}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}