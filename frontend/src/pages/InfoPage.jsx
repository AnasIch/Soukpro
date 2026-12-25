import { Link } from 'react-router-dom';
import { PageHeader } from 'components/layout/PageHeader';
import { Button, ArrowRightIcon } from 'components/ui';
import { infoPagesByGroup, INFO_PAGES } from 'data/infoPages';
import { ROUTES } from 'data/navigation';
import { formatDate } from 'utils/format';

const linkClass = 'focus-ring rounded-sm text-small text-content-secondary hover:text-primary-700';

/**
 * A text page of data/infoPages.js (delivery, returns, legal pages): header,
 * table of contents (sticky from `lg`), sections, and the related pages.
 * `slug`: a key of INFO_PAGES.
 */
export default function InfoPage({ slug }) {
  const page = INFO_PAGES[slug];
  const related = infoPagesByGroup(page.group).filter(([key]) => key !== slug);

  return (
    <>
      <title>{`${page.title} · SoukPro`}</title>
      <PageHeader breadcrumbs={[{ label: 'Accueil', to: ROUTES.home }, { label: page.title }]} title={page.title} description={page.description}>
        <p className="mt-3 text-meta text-content-muted">Mis à jour le {formatDate(page.updatedAt)}</p>
      </PageHeader>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-14">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="Sommaire">
            <p className="text-meta font-semibold uppercase tracking-eyebrow text-content-muted">Sommaire</p>
            <ol className="mt-3 flex flex-col gap-2 border-s border-line ps-4">
              {page.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className={linkClass}>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <div className="flex max-w-3xl flex-col gap-10">
          <article className="flex flex-col gap-8">
            {page.sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-24">
                <h2 id={`${section.id}-title`} className="text-h3 text-content">
                  {section.title}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-body text-content-secondary">
                    {paragraph}
                  </p>
                ))}
                {section.list && (
                  <ul className="mt-3 flex list-disc flex-col gap-2 ps-5 text-body text-content-secondary marker:text-primary">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.after && <p className="mt-3 text-body text-content-secondary">{section.after}</p>}
              </section>
            ))}
          </article>

          <div className="flex flex-col gap-4 rounded-card border border-line bg-surface-raised p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-label text-content">Une question sur cette page ?</p>
              <p className="mt-0.5 text-small text-content-secondary">Consultez le centre d’aide ou écrivez-nous.</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button as={Link} to={ROUTES.help} variant="outline">
                Centre d’aide
              </Button>
              <Button as={Link} to={ROUTES.contact} rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
                Nous contacter
              </Button>
            </div>
          </div>

          {related.length > 0 && (
            <nav aria-label="Pages associées">
              <p className="text-label text-content">Voir aussi</p>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {related.map(([key, item]) => (
                  <li key={key}>
                    <Link to={item.path} className="focus-ring rounded-sm text-small font-semibold text-primary-700 hover:text-primary-800">
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
