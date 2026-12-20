import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from 'lib/utils';

// shadcn/ui Tabs, adapted (see README.md). Arrow keys move between tabs;
// the list scrolls sideways on narrow screens instead of wrapping.
export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      className={cn(
        'inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-control bg-muted p-1 text-content-secondary',
        className
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'focus-ring inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-inner px-3 text-label transition-colors duration-fast',
        'hover:text-content disabled:pointer-events-none disabled:opacity-50',
        'data-[state=active]:bg-card data-[state=active]:text-content data-[state=active]:shadow-control',
        className
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }) {
  return <TabsPrimitive.Content className={cn('focus-ring mt-4 rounded-control', className)} {...props} />;
}
