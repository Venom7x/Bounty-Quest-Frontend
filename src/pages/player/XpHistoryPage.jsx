import { ChevronLeft, ChevronRight, History } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../../components/common/GlassCard';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States';
import XpIndicator from '../../components/player/XpIndicator';
import { playerService } from '../../services/playerService';
import { formatDateTime } from '../../utils/formatters';

const TX_BADGE = {
  POSITIVE_QUEST_REWARD: 'border-status-success/35 bg-status-success/10 text-status-success',
  NEGATIVE_QUEST_REWARD: 'border-brand-cyan/35 bg-brand-cyan/10 text-brand-cyan',
  ACHIEVEMENT_REWARD: 'border-status-warning/35 bg-status-warning/10 text-status-warning',
  BONUS_REWARD: 'border-brand-purple/35 bg-brand-purple/10 text-brand-purple',
  POSITIVE_QUEST_PENALTY: 'border-status-danger/35 bg-status-danger/10 text-status-danger',
  NEGATIVE_QUEST_PENALTY: 'border-status-danger/45 bg-status-danger/15 text-status-danger',
  REVERSAL: 'border-status-warning/40 bg-status-warning/15 text-status-warning',
  MANUAL_ADJUSTMENT: 'border-white/15 bg-white/[0.06] text-txt-secondary',
};

export default function XpHistoryPage() {
  const [pageData, setPageData] = useState(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLedger = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await playerService.getXpHistory(page, 20);
      setPageData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
          <History className="h-6 w-6 text-brand-purple" /> XP Transaction History
        </h1>
        <p className="text-sm text-txt-secondary">
          Complete immutable audit ledger of every reward, penalty, achievement bonus, and check-in reversal.
        </p>
      </div>

      {loading ? (
        <LoadingState message="Loading XP transaction ledger..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadLedger} />
      ) : !pageData || pageData.content.length === 0 ? (
        <EmptyState
          icon={History}
          title="No XP transactions yet"
          description="Complete a positive quest or log a negative habit check-in to record your first entry."
        />
      ) : (
        <GlassCard className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-txt-secondary">
                <tr>
                  <th className="py-3 pr-4">Activity / Description</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Related Quest</th>
                  <th className="py-3 pr-4">Cycle Date</th>
                  <th className="py-3 pr-4">Timestamp</th>
                  <th className="py-3 text-right">XP Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pageData.content.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.03]">
                    <td className="py-3.5 pr-4 font-medium text-txt-primary">{tx.description}</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          TX_BADGE[tx.transactionType] || TX_BADGE.MANUAL_ADJUSTMENT
                        }`}
                      >
                        {tx.transactionType.replaceAll('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4">
                      {tx.taskId ? (
                        <Link to={`/quests/${tx.taskId}`} className="text-brand-cyan hover:underline">
                          {tx.taskTitle || `Quest #${tx.taskId}`}
                        </Link>
                      ) : (
                        <span className="text-txt-secondary">—</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-txt-secondary">{tx.cycleDate || '—'}</td>
                    <td className="py-3.5 pr-4 text-txt-secondary">{formatDateTime(tx.createdAt)}</td>
                    <td className="py-3.5 text-right">
                      <XpIndicator amount={tx.xpAmount} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-txt-secondary">
            <span>
              Page <strong className="text-white">{pageData.number + 1}</strong> of{' '}
              <strong className="text-white">{Math.max(1, pageData.totalPages)}</strong> ({pageData.totalElements} entries)
            </span>
            <div className="flex gap-2">
              <button
                disabled={pageData.first}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="btn-ghost px-3 py-1.5 text-xs"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <button
                disabled={pageData.last}
                onClick={() => setPage((p) => p + 1)}
                className="btn-ghost px-3 py-1.5 text-xs"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}