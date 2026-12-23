import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ message = 'Loading quest data...' }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center gap-3 py-16 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-brand-purple" />
      <p className="text-sm text-txt-secondary">{message}</p>
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center gap-4 border-status-danger/30 py-14 text-center">
      <div className="rounded-full bg-status-danger/15 p-3 text-status-danger">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <div>
        <h3 className="font-display text-base font-semibold text-txt-primary">Failed to load data</h3>
        <p className="mt-1 text-sm text-txt-secondary">{message}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost">
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center gap-3 py-14 text-center">
      <div className="rounded-2xl bg-white/[0.06] p-3.5 text-brand-cyan">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="font-display text-base font-semibold text-txt-primary">{title}</h3>
      {description && <p className="max-w-sm text-sm text-txt-secondary">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}