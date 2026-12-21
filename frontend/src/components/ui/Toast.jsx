import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from 'utils/cn';
import { duration as motionDuration, ease } from 'utils/motion';
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, InfoIcon, XIcon } from './icons';

const variants = {
  success: { Icon: CheckCircleIcon, icon: 'bg-success-50 text-success-700 ring-success-200' },
  warning: { Icon: AlertTriangleIcon, icon: 'bg-warning-50 text-warning-700 ring-warning-200' },
  danger: { Icon: AlertCircleIcon, icon: 'bg-danger-50 text-danger-700 ring-danger-200' },
  info: { Icon: InfoIcon, icon: 'bg-info-50 text-info-700 ring-info-200' },
};

/**
 * Renders the toast stack. Use it through ToastProvider and useToast()
 * (src/context/ToastContext.jsx), not directly.
 * Bottom-right on tablet/desktop, full width at the bottom on mobile.
 */
export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-toast flex flex-col items-stretch gap-2 p-4 sm:inset-x-auto sm:end-0 sm:w-full sm:max-w-sm"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onDismiss }) {
  const [paused, setPaused] = useState(false);
  const { Icon, icon } = variants[toast.variant] ?? variants.info;
  const { id, duration } = toast;

  // Auto-dismiss, paused while hovered or focused so it can be read.
  useEffect(() => {
    if (paused || !Number.isFinite(duration)) return undefined;
    const timer = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timer);
  }, [paused, duration, id, onDismiss]);

  return (
    <motion.div
      layout
      role={toast.variant === 'danger' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: motionDuration.fast } }}
      transition={{ duration: motionDuration.base, ease: ease.emphasized }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="glass pointer-events-auto flex items-start gap-3 rounded-card p-4 shadow-overlay"
    >
      <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 ring-inset', icon)}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-label font-semibold text-content">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-small text-content-secondary">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Fermer la notification"
        className="focus-ring -me-1 -mt-1 shrink-0 rounded-control p-1 text-content-muted transition-colors duration-fast hover:bg-surface-muted hover:text-content"
      >
        <XIcon className="h-5 w-5" />
      </button>
    </motion.div>
  );
}
