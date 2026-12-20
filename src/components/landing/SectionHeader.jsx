import { Reveal } from 'components/motion';
import { cn } from 'utils/cn';

/** Small uppercase label above a section title. */
export function Eyebrow({ className, children }) {
  return (
    <p className={cn('text-meta font-semibold uppercase tracking-eyebrow text-primary-700', className)}>{children}</p>
  );
}

/** Eyebrow + h2 + description, with an optional action at the end (from `md`). */
export function SectionHeader({ id, eyebrow, title, description, action, className }) {
  return (
    <Reveal
      preset="fadeUpSmall"
      className={cn('flex flex-col gap-5 md:flex-row md:items-end md:justify-between', className)}
    >
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 id={id} className="mt-2 text-h2 text-content">
          {title}
        </h2>
        {description && <p className="mt-2 text-body text-content-secondary">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
