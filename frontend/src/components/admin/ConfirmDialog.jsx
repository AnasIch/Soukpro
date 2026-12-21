import { useState } from 'react';
import { AlertTriangle, HelpCircle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from 'components/shadcn/alert-dialog';
import { Button } from 'components/ui';
import { cn } from 'lib/utils';

const tones = {
  danger: { icon: AlertTriangle, ring: 'bg-danger-50 text-danger-700', button: 'danger' },
  primary: { icon: HelpCircle, ring: 'bg-primary-50 text-primary-700', button: 'primary' },
};

/**
 * Asks before an action that changes an account or deletes data.
 * - `open` / `onOpenChange`: controlled
 * - `title`, `description`, `confirmLabel` (name the action: "Suspendre"),
 *   `cancelLabel`
 * - `tone`: danger (default) | primary
 * - `onConfirm()`: may return a Promise. The button shows a spinner, the
 *   dialog closes when it resolves and stays open if it rejects (the
 *   caller shows the error toast).
 * - `children`: extra content (e.g. a required reason field);
 *   `confirmDisabled` until it is valid
 * Escape and "Annuler" close it; focus starts on "Annuler".
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  tone = 'danger',
  onConfirm,
  confirmDisabled = false,
  children,
}) {
  const [pending, setPending] = useState(false);
  const { icon: Icon, ring, button } = tones[tone] ?? tones.danger;

  const confirm = async () => {
    setPending(true);
    try {
      await onConfirm?.();
      onOpenChange(false);
    } catch {
      // Stay open: the caller reports the error.
    } finally {
      setPending(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogHeader className="flex-row items-start gap-4">
          <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', ring)} aria-hidden="true">
            <Icon className="h-5 w-5" />
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <AlertDialogTitle>{title}</AlertDialogTitle>
            {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
          </div>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button variant="outline" disabled={pending}>
              {cancelLabel}
            </Button>
          </AlertDialogCancel>
          {/* Not an AlertDialogAction: that would close before an async onConfirm settles. */}
          <Button variant={button} loading={pending} disabled={confirmDisabled} onClick={confirm}>
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
