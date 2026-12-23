import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

const STYLES = {
  success: { icon: CheckCircle2, border: 'border-status-success/40', text: 'text-status-success' },
  danger: { icon: XCircle, border: 'border-status-danger/40', text: 'text-status-danger' },
  warning: { icon: AlertTriangle, border: 'border-status-warning/40', text: 'text-status-warning' },
  info: { icon: Info, border: 'border-brand-cyan/40', text: 'text-brand-cyan' },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useUiStore();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => {
          const style = STYLES[toast.type] || STYLES.info;
          const Icon = style.icon;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              className={`flex items-start gap-3 rounded-xl border ${style.border} bg-[#111528]/95 p-3.5 shadow-2xl backdrop-blur-xl`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.text}`} />
              <div className="min-w-0 flex-1">
                {toast.title && <p className="text-sm font-semibold text-txt-primary">{toast.title}</p>}
                {toast.message && <p className="mt-0.5 text-xs text-txt-secondary">{toast.message}</p>}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-txt-secondary transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}