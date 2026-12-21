import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { ToastViewport } from 'components/ui/Toast';

const ToastContext = createContext(null);
const MAX_TOASTS = 4;

/**
 * Wrap the app once. Then anywhere:
 *   const toast = useToast();
 *   toast.success('Commande envoyée', { description: '…' });
 * Variants: success, warning, danger, info. Options: description, duration
 * (ms, default 5000; Infinity keeps it until closed).
 */
export function ToastProvider({ children, defaultDuration = 5000 }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(
    ({ title, description, variant = 'info', duration = defaultDuration }) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((current) => [
        ...current.slice(-(MAX_TOASTS - 1)),
        { id, title, description, variant, duration },
      ]);
      return id;
    },
    [defaultDuration]
  );

  const api = useMemo(() => {
    const withVariant = (variant) => (title, options) => show({ ...options, title, variant });
    return {
      show,
      dismiss,
      success: withVariant('success'),
      warning: withVariant('warning'),
      danger: withVariant('danger'),
      info: withVariant('info'),
    };
  }, [show, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>.');
  return context;
}
