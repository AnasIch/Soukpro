import { cn } from 'lib/utils';

// shadcn/ui Table, adapted (see README.md). The wrapper scrolls sideways
// on narrow screens so the page itself never does.
export function Table({ className, wrapperClassName, ...props }) {
  return (
    <div data-slot="table-container" className={cn('relative w-full overflow-x-auto', wrapperClassName)}>
      <table data-slot="table" className={cn('w-full caption-bottom text-small', className)} {...props} />
    </div>
  );
}

export function TableHeader({ className, ...props }) {
  return <thead data-slot="table-header" className={cn('bg-muted/60 [&_tr]:border-b', className)} {...props} />;
}

export function TableBody({ className, ...props }) {
  return <tbody data-slot="table-body" className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}

export function TableRow({ className, ...props }) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'border-b border-border transition-colors duration-fast hover:bg-muted/50 data-[state=selected]:bg-primary-50',
        className
      )}
      {...props}
    />
  );
}

export function TableHead({ className, ...props }) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'h-11 whitespace-nowrap px-4 text-start align-middle text-meta font-semibold text-content-secondary',
        className
      )}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }) {
  return <td data-slot="table-cell" className={cn('whitespace-nowrap px-4 py-3 align-middle text-content', className)} {...props} />;
}

export function TableCaption({ className, ...props }) {
  return <caption data-slot="table-caption" className={cn('mt-4 text-small text-muted-foreground', className)} {...props} />;
}
