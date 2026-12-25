import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from 'components/layout/PageHeader';
import { Button, ChevronDownIcon, EmptyState, SearchBar, SearchIcon } from 'components/ui';
import { HELP_TOPICS } from 'data/helpTopics';
import { ROUTES } from 'data/navigation';

/** Accents and case ignored: "Recommander" finds "recommander", "livraison" finds "Livraison". */
const normalize = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** One question: native <details>, so it opens with the keyboard and without script. */
function Question({ question, open }) {
  return (
    <details open={open} className="group border-b border-line last:border-b-0">
      <summary className="focus-ring flex cursor-pointer list-none items-center justify-between gap-4 rounded-control py-4 text-body font-semibold text-content hover:text-primary-700 [&::-webkit-details-marker]:hidden">
        {question.q}
        <ChevronDownIcon className="h-5 w-5 shrink-0 text-content-muted transition-transform duration-fast group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-4">
        <p className="text-body text-content-secondary">{question.a}</p>
        {question.links && (
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {question.links.map((link) => (
              <Link key={link.to} to={link.to} className="focus-ring rounded-sm text-small font-semibold text-primary-700 hover:text-primary-800">
                {link.label}
              </Link>
            ))}
          </p>
        )}
      </div>
    </details>
  );
}

/** /aide: frequently asked questions by topic, with a search across questions and answers. */
export default function HelpPage() {
  const [query, setQuery] = useState('');
  const search = normalize(query.trim());

  const topics = useMemo(
    () =>
      HELP_TOPICS.map((topic) => ({
        ...topic,
        questions: search ? topic.questions.filter((question) => normalize(`${question.q} ${question.a}`).includes(search)) : topic.questions,
      })).filter((topic) => topic.questions.length > 0),
    [search]
  );
  const resultCount = topics.reduce((sum, topic) => sum + topic.questions.length, 0);

  return (
    <>
      <title>Centre d’aide · SoukPro</title>
      <PageHeader
        breadcrumbs={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Centre d’aide' }]}
        title="Centre d’aide"
        description="Les réponses aux questions les plus fréquentes des commerçants et des fournisseurs."
        aside={<SearchBar value={query} onChange={setQuery} onSearch={setQuery} label="Rechercher dans l’aide" placeholder="Rechercher : livraison, annuler, paiement…" showSubmit={false} />}
      />

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-14">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="Thèmes">
            <p className="text-meta font-semibold uppercase tracking-eyebrow text-content-muted">Thèmes</p>
            <ol className="mt-3 flex flex-col gap-2 border-s border-line ps-4">
              {HELP_TOPICS.map((topic) => (
                <li key={topic.id}>
                  <a href={`#${topic.id}`} className="focus-ring rounded-sm text-small text-content-secondary hover:text-primary-700">
                    {topic.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <div className="flex max-w-3xl flex-col gap-8">
          {search && (
            <p className="text-small text-content-secondary" aria-live="polite">
              {resultCount ? `${resultCount} réponse${resultCount > 1 ? 's' : ''} pour « ${query.trim()} »` : `Aucune réponse pour « ${query.trim()} »`}
            </p>
          )}
          {topics.length === 0 ? (
            <EmptyState
              icon={<SearchIcon className="h-6 w-6" />}
              title="Aucune question ne correspond"
              description="Essayez un autre mot, ou posez-nous directement votre question."
              action={
                <Button as={Link} to={ROUTES.contact}>
                  Nous contacter
                </Button>
              }
              className="rounded-card border border-line bg-surface-raised"
            />
          ) : (
            topics.map((topic) => (
              <section key={topic.id} id={topic.id} aria-labelledby={`${topic.id}-title`} className="scroll-mt-24 rounded-card border border-line bg-surface-raised px-5 shadow-card">
                <h2 id={`${topic.id}-title`} className="border-b border-line py-4 text-h3 text-content">
                  {topic.title}
                </h2>
                {topic.questions.map((question) => (
                  <Question key={question.q} question={question} open={Boolean(search)} />
                ))}
              </section>
            ))
          )}

          <div className="flex flex-col gap-4 rounded-card bg-primary-700 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-h3 text-content-inverse">Vous ne trouvez pas votre réponse ?</h2>
              <p className="mt-1 text-small text-primary-100">Notre équipe vous répond du lundi au samedi, de 9 h à 18 h.</p>
            </div>
            <Button as={Link} to={ROUTES.contact} variant="inverse" className="shrink-0">
              Nous contacter
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
