import { Link } from 'react-router-dom';
import { Reveal, Stagger, StaggerItem } from 'components/motion';
import { Button, ArrowRightIcon } from 'components/ui';
import { cn } from 'utils/cn';
import { unsplash } from 'utils/images';
import { featureIcons } from './featureIcons';
import { Eyebrow } from './SectionHeader';

function BenefitList({ benefits, divided }) {
  return (
    <Stagger as="ul" step={0.1} className={cn('mt-8', divided ? 'divide-y divide-line border-y border-line' : 'space-y-6')}>
      {benefits.map((benefit) => {
        const Icon = featureIcons[benefit.icon];
        return (
          <StaggerItem as="li" key={benefit.title} preset="fadeUpSmall" className={cn('flex gap-4', divided && 'py-5')}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line bg-surface-raised text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-body font-semibold text-content">{benefit.title}</h3>
              <p className="mt-1 text-small text-content-secondary">{benefit.description}</p>
            </div>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}

/**
 * Benefits for one audience. `layout="split"`: open two-column block, photo
 * first. `layout="panel"`: contained bordered panel, photo filling one side.
 * The two layouts keep consecutive audience blocks from looking identical.
 */
export function BenefitsSection({ id, eyebrow, title, description, benefits, photo, photoAlt, cta, layout = 'split' }) {
  const titleId = `${id}-title`;
  const panel = layout === 'panel';
  const image = unsplash(photo, panel ? { width: 640, height: 640 } : { width: 640, height: 520 });

  const text = (
    <div className={cn(panel && 'p-6 sm:p-8 lg:p-12')}>
      <Reveal preset="fadeUpSmall">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 id={titleId} className="mt-2 text-h2 text-content">
          {title}
        </h2>
        <p className="mt-2 text-body text-content-secondary">{description}</p>
      </Reveal>
      <BenefitList benefits={benefits} divided={panel} />
      {cta && (
        <Reveal preset="fadeUpSmall" delay={0.3} className="mt-8">
          <Button as={Link} to={cta.to} size="lg" rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
            {cta.label}
          </Button>
        </Reveal>
      )}
    </div>
  );

  const img = (
    <img
      src={image.src}
      srcSet={image.srcSet}
      alt={photoAlt}
      width="640"
      height={panel ? 640 : 520}
      loading="lazy"
      decoding="async"
      className={cn('w-full bg-surface-muted object-cover', panel ? 'aspect-[16/10] h-full lg:aspect-auto' : 'aspect-[16/13] rounded-card')}
    />
  );

  return (
    <section id={id} aria-labelledby={titleId} className="scroll-mt-20 py-section">
      <div className="container-page">
        {panel ? (
          <div className="grid overflow-hidden rounded-card border border-line bg-surface-raised lg:grid-cols-2">
            {text}
            <Reveal preset="fadeIn" className="order-first min-h-full lg:order-last">
              {img}
            </Reveal>
          </div>
        ) : (
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal preset="imageReveal">{img}</Reveal>
            {text}
          </div>
        )}
      </div>
    </section>
  );
}
