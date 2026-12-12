import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from 'utils/cn';
import { duration, ease } from 'utils/motion';
import { useBodyScrollLock } from 'hooks/useBodyScrollLock';
import { useFocusTrap } from 'hooks/useFocusTrap';
import { Button } from './Button';
import { XIcon } from './icons';

const sizes = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
};

/**
 * Accessible dialog: focus is trapped inside and restored on close, Escape
 * and the overlay close it, page scroll is locked. On mobile it slides up
 * as a bottom sheet; from `sm` it is centered.
 */
export function Modal({ open, ...props }) {
  return createPortal(
    <AnimatePresence>{open && <ModalPanel {...props} />}</AnimatePresence>,
    document.body
  );
}

function ModalPanel({
  onClose,
  title,
  description,
  footer,
  size = 'md',
  closeOnOverlayClick = true,
  initialFocusRef,
  children,
}) {
  const panelRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useBodyScrollLock();
  useFocusTrap(panelRef, initialFocusRef);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-modal flex items-end justify-center sm:items-center sm:p-4">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-navy/60 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: duration.base }}
        onClick={closeOnOverlayClick ? onClose : undefined}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={cn(
          'relative flex max-h-[90vh] w-full flex-col rounded-t-modal bg-surface-raised shadow-modal focus:outline-none sm:rounded-modal',
          sizes[size]
        )}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: duration.slow, ease: ease.emphasized }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-h3 text-content">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-small text-content-secondary">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={onClose}
            aria-label="Fermer"
            className="-me-2 -mt-1"
          >
            <XIcon className="h-5 w-5" />
          </Button>
        </div>

        <div className="overflow-y-auto px-5 py-5 text-body text-content-secondary sm:px-6">{children}</div>

        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </div>
        )}
      </motion.div>
    </div>
  );
}
