// src/pages/quests/EditQuestPage.jsx
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import { ErrorState, LoadingState } from '../../components/common/States';
import QuestForm from '../../components/quests/QuestForm';
import { questService } from '../../services/questService';
import { useUiStore } from '../../store/uiStore';

export default function EditQuestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addToast = useUiStore((s) => s.addToast);

  const [task, setTask] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([questService.getTaskById(id), questService.getCategories()])
      .then(([t, cats]) => {
        setTask(t);
        setCategories(cats);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Loading quest configuration..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to={`/quests/${id}`} className="inline-flex items-center gap-1.5 text-xs text-txt-secondary hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Quest Details
      </Link>
      <GlassCard>
        <h1 className="mb-6 font-display text-2xl font-bold text-white">Edit Quest</h1>
        <QuestForm
          categories={categories}
          initialValues={task}
          isEdit
          onCancel={() => navigate(`/quests/${id}`)}
          onSubmit={async (payload) => {
            await questService.updateTask(id, payload);
            addToast({ type: 'success', title: 'Quest Updated', message: payload.title });
            navigate(`/quests/${id}`);
          }}
        />
      </GlassCard>
    </div>
  );
}