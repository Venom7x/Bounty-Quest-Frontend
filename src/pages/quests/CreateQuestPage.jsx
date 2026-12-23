// src/pages/quests/CreateQuestPage.jsx
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import { LoadingState } from '../../components/common/States';
import QuestForm from '../../components/quests/QuestForm';
import { questService } from '../../services/questService';
import { useUiStore } from '../../store/uiStore';

export default function CreateQuestPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const addToast = useUiStore((s) => s.addToast);

  useEffect(() => {
    questService.getCategories().then(setCategories).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Loading categories..." />;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/quests" className="inline-flex items-center gap-1.5 text-xs text-txt-secondary hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Quests
      </Link>
      <GlassCard>
        <h1 className="mb-6 font-display text-2xl font-bold text-white">Create New Quest or Negative Habit</h1>
        <QuestForm
          categories={categories}
          onCancel={() => navigate(-1)}
          onSubmit={async (payload) => {
            const created = await questService.createTask(payload);
            addToast({ type: 'success', title: 'Quest Created', message: created.title });
            navigate(created.taskType === 'NEGATIVE' ? '/habits' : '/quests');
          }}
        />
      </GlassCard>
    </div>
  );
}