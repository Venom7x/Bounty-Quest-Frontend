import { AlertTriangle, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Modal from '../common/Modal';

const OPTIONS = [
  { value: 'AVOIDED', label: 'AVOIDED (Grant Avoidance XP)', color: 'border-status-success/50 bg-status-success/15 text-status-success' },
  { value: 'PERFORMED', label: 'PERFORMED (Apply Penalty XP)', color: 'border-status-danger/50 bg-status-danger/15 text-status-danger' },
  { value: 'EXCUSED', label: 'EXCUSED (0 XP Neutral)', color: 'border-status-warning/50 bg-status-warning/15 text-status-warning' },
];

export default function HabitCorrectionModal({ target, onClose, onConfirm }) {
  const [newStatus, setNewStatus] = useState('AVOIDED');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (target) {
      const next = target.status === 'AVOIDED' ? 'PERFORMED' : 'AVOIDED';
      setNewStatus(next);
      setNotes(target.notes || '');
    }
  }, [target]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!target) return;
    setSubmitting(true);
    try {
      await onConfirm(target.checkinId, { newStatus, notes });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={Boolean(target)} onClose={onClose} title="Correct Accidental Check-In">
      {target && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl border border-status-warning/35 bg-status-warning/10 p-3 text-xs text-status-warning">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Correcting <strong>{target.title}</strong> (currently <strong>{target.status}</strong>) will
                automatically append an immutable <strong>REVERSAL</strong> entry to your XP ledger and post
                the updated transaction.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-txt-secondary">Select Corrected Status</label>
            {OPTIONS.filter((opt) => opt.value !== target.status).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setNewStatus(opt.value)}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                  newStatus === opt.value
                    ? opt.color
                    : 'border-white/10 bg-white/[0.03] text-txt-secondary hover:bg-white/[0.06]'
                }`}
              >
                <span>{opt.label}</span>
                <span className="text-xs uppercase">{newStatus === opt.value ? 'Selected' : ''}</span>
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-txt-secondary">Correction Note (optional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Tapped Performed by mistake"
              className="input-glass resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Apply Reversal & Update
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}