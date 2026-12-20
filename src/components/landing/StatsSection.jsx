import { CountUp, Reveal, Stagger, StaggerItem } from 'components/motion';
import { stats } from 'data/landing';

export function StatsSection() {
  return (
    <section aria-labelledby="stats-title" className="bg-navy py-section">
      <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:items-center lg:gap-16">
        <Reveal preset="fadeUpSmall">
          <h2 id="stats-title" className="text-h2 text-content-inverse">
            SoukPro en chiffres
          </h2>
          <p className="mt-2 text-body text-navy-muted">
            La marketplace de gros qui grandit avec les commerçants marocains.
          </p>
        </Reveal>
        <Stagger as="dl" step={0.1} className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {stats.map((stat) => (
            <StaggerItem key={stat.label} preset="fadeUpSmall" className="flex flex-col border-s border-navy-lighter ps-4">
              <dt className="order-2 mt-1 text-label text-content-inverse">{stat.label}</dt>
              <dd className="order-1 text-h1 tabular-nums text-content-inverse">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </dd>
              <dd className="order-3 mt-0.5 text-meta text-navy-muted">{stat.description}</dd>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
