import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from 'utils/cn';
import { duration as motionDuration, ease } from 'utils/motion';
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, InfoIcon, XIcon } from './icons';

const variants = {
  success: { Icon: CheckCircleIcon, icon: 'text-success', border: 'border-s-success' },
  warning: { Icon: AlertTriangleIcon, icon: 'text-warning-700', border: 'border-s-warning' },
  danger: { Icon: AlertCircleIcon, icon: 'text-danger', border: 'border-s-danger' },
  info: { Icon: InfoIcon, icon: 'text-info', border: 'border-s-info' },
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
  const { Icon, icon, border } = variants[toast.variant] ?? variants.info;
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
      className={cn(
        'pointer-events-auto flex items-start gap-3 rounded-card border border-s-4 border-line bg-surface-raised p-4 shadow-overlay',
        border
      )}
    >
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', icon)} />
      <div className="min-w-0 flex-1">
        <p className="text-label text-content">{toast.title}</p>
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
        <XIcon className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
