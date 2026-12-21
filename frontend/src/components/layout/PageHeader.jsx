import { Reveal, SplitHeading } from 'components/motion';
import { Breadcrumbs } from 'components/ui';
import { cn } from 'utils/cn';

/**
 * Top of an inner page: breadcrumb, h1, description, and an optional
 * `aside` (search field, actions) on the right from `lg`.
 * `animatedTitle`: the h1 words rise in (SplitHeading).
 */
export function PageHeader({ breadcrumbs, title, description, aside, animatedTitle = false, children, className }) {
  return (
    <header className={cn('border-b border-line bg-surface-raised', className)}>
      <div className="container-page py-6 lg:py-8">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <Reveal
          className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10"
        >
          <div className="max-w-2xl">
            {animatedTitle ? (
              <SplitHeading as="h1" className="text-h1 text-content">
                {title}
              </SplitHeading>
            ) : (
              <h1 className="text-h1 text-content">{title}</h1>
            )}
            {description && <p className="mt-2 text-body text-content-secondary">{description}</p>}
          </div>
          {aside && <div className="w-full lg:max-w-md">{aside}</div>}
        </Reveal>
        {children}
      </div>
    </header>
  );
}
