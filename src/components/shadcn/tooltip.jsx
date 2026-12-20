import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from 'lib/utils';

// shadcn/ui Tooltip, adapted (see README.md). Wrap the app area in one
// <TooltipProvider>; tooltips repeat a visible or aria label, never carry
// information of their own.
export const TooltipProvider = ({ delayDuration = 200, ...props }) => (
  <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
);
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export function TooltipContent({ className, sideOffset = 6, ...props }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'z-toast overflow-hidden rounded-inner bg-navy px-2.5 py-1.5 text-meta text-content-inverse shadow-overlay',
          'animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          className
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
}
