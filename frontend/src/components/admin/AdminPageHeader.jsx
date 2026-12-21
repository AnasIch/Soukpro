import { Reveal } from 'components/motion';
import { Breadcrumbs } from 'components/ui';
import { cn } from 'lib/utils';

/**
 * Top of an admin page: breadcrumb, h1, short description and the page
 * actions (end side from `sm`, stacked below on mobile). `children` sits
 * under the title row (tabs, filters). Fades in once; no split heading in
 * the dashboard (see the scroll-animations skill).
 */
export function AdminPageHeader({ breadcrumbs, title, description, actions, children, className }) {
  return (
    <Reveal as="header" variant="fade" className={cn('flex flex-col gap-4', className)}>
      {breadcrumbs?.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 max-w-2xl">
          <h1 className="text-h1 text-content">{title}</h1>
          {description && <p className="mt-1.5 text-body text-content-secondary">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </Reveal>
  );
}
