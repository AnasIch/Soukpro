// Development-only showcase of the design tokens and UI kit.
// Not an application page: delete or hide it once real pages exist.
import { useState } from 'react';
import {
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardFooter,
  CardHeader,
  Dropdown,
  EmptyState,
  Input,
  LoadingSpinner,
  Modal,
  Pagination,
  PlusIcon,
  SearchBar,
  Select,
  Skeleton,
} from 'components/ui';
import { useToast } from 'context/ToastContext';
import { MotionPreview } from './MotionPreview';

const swatches = [
  { group: 'Primaire (bleu #2F3FBF)', items: [
    ['primary-50', 'bg-primary-50'], ['primary-100', 'bg-primary-100'], ['primary-300', 'bg-primary-300'],
    ['primary-500', 'bg-primary-500'], ['primary · 600', 'bg-primary'], ['primary-700', 'bg-primary-700'],
    ['primary-900', 'bg-primary-900'],
  ] },
  { group: 'Accent (ambre #F2A33A)', items: [
    ['accent-50', 'bg-accent-50'], ['accent-100', 'bg-accent-100'], ['accent-300', 'bg-accent-300'],
    ['accent · 500', 'bg-accent'], ['accent-600', 'bg-accent-600'], ['accent-700', 'bg-accent-700'],
    ['accent-900', 'bg-accent-900'],
  ] },
  { group: 'Navy & surfaces', items: [
    ['navy', 'bg-navy'], ['navy-light', 'bg-navy-light'], ['navy-lighter', 'bg-navy-lighter'],
    ['surface', 'bg-surface'], ['surface-raised', 'bg-surface-raised'], ['surface-muted', 'bg-surface-muted'],
    ['line', 'bg-line'],
  ] },
  { group: 'Statuts', items: [
    ['success', 'bg-success'], ['warning', 'bg-warning'], ['danger', 'bg-danger'], ['info', 'bg-info'],
    ['success-50', 'bg-success-50'], ['danger-50', 'bg-danger-50'], ['info-50', 'bg-info-50'],
  ] },
];

const typeScale = [
  ['text-display', 'Display', 'Le marché B2B du Maroc'],
  ['text-h1', 'Page heading · h1', 'Catalogue fournisseurs'],
  ['text-h2', 'Section heading · h2', 'Produits recommandés'],
  ['text-h3', 'Subsection · h3', 'Détails de la commande'],
  ['text-body-lg', 'Body large', 'Achetez en gros auprès de fournisseurs vérifiés.'],
  ['text-body', 'Body', 'Comparez les prix, demandez un devis et suivez vos livraisons.'],
  ['text-small', 'Small', 'Livraison estimée sous 3 à 5 jours ouvrés.'],
  ['text-label', 'Label', 'Quantité minimale'],
  ['text-meta text-content-muted', 'Metadata', 'Mis à jour le 12 déc. 2026 · Casablanca'],
];

function Section({ title, description, children }) {
  return (
    <section className="border-t border-line py-10">
      <h2 className="text-h2">{title}</h2>
      {description && <p className="mt-1 text-small text-content-secondary">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function DesignSystemPreview() {
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(4);
  const [loading, setLoading] = useState(false);

  const fakeSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Enregistré', { description: 'Vos modifications ont été enregistrées.' });
    }, 1200);
  };

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar sample (navy) */}
      <aside className="bg-navy px-4 py-6 text-navy-muted lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
        <p className="px-3 text-h3 text-content-inverse">SoukPro</p>
        <p className="px-3 text-meta">Design System</p>
        <nav aria-label="Exemple de barre latérale" className="mt-6">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            {['Tableau de bord', 'Produits', 'Commandes', 'Fournisseurs', 'Paramètres'].map((item, i) => (
              <li key={item}>
                <a
                  href="#top"
                  aria-current={i === 1 ? 'page' : undefined}
                  className={
                    'focus-ring block whitespace-nowrap rounded-control px-3 py-2 text-label transition-colors duration-fast ' +
                    (i === 1
                      ? 'bg-navy-light text-content-inverse'
                      : 'hover:bg-navy-light hover:text-content-inverse')
                  }
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <main id="top" className="container-page min-w-0 py-section">
        <header className="pb-8">
          <Badge variant="accent">Aperçu interne</Badge>
          <h1 className="mt-3 text-display">Design System SoukPro</h1>
          <p className="mt-3 max-w-2xl text-body-lg text-content-secondary">
            Tokens, typographie et composants réutilisables. Cette page sert uniquement au développement.
          </p>
        </header>

        <Section title="Couleurs" description="Définies dans src/styles/tokens.css, utilisées via Tailwind.">
          <div className="space-y-6">
            {swatches.map(({ group, items }) => (
              <div key={group}>
                <h3 className="text-label text-content-secondary">{group}</h3>
                <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                  {items.map(([name, className]) => (
                    <li key={name}>
                      <div className={`h-14 rounded-control border border-line ${className}`} />
                      <p className="mt-1 text-meta text-content-muted">{name}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Typographie" description="Inter. Les tailles display, h1 et h2 s'adaptent à l'écran.">
          <div className="space-y-5">
            {typeScale.map(([className, name, sample]) => (
              <div key={name} className="grid gap-1 sm:grid-cols-[12rem_1fr] sm:items-baseline">
                <p className="text-meta text-content-muted">{name}</p>
                <p className={className}>{sample}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Boutons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primaire</Button>
            <Button variant="secondary">Secondaire</Button>
            <Button variant="outline">Contour</Button>
            <Button variant="ghost">Discret</Button>
            <Button variant="danger">Supprimer</Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button size="sm">Petit</Button>
            <Button size="md">Moyen</Button>
            <Button size="lg">Grand</Button>
            <Button leftIcon={<PlusIcon className="h-4 w-4" />}>Ajouter</Button>
            <Button loading={loading} onClick={fakeSave}>
              {loading ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
            <Button disabled>Désactivé</Button>
            <Button variant="outline" iconOnly aria-label="Ajouter un produit">
              <PlusIcon className="h-5 w-5" />
            </Button>
          </div>
        </Section>

        <Section title="Champs de formulaire">
          <div className="grid gap-5 md:grid-cols-2">
            <Input label="Nom de l'entreprise" placeholder="Ex. Atlas Distribution" />
            <Input label="E-mail professionnel" type="email" hint="Nous ne partageons jamais votre e-mail." required />
            <Input label="ICE" defaultValue="12345" error="L'ICE doit contenir 15 chiffres." />
            <Input label="Ville" defaultValue="Casablanca" disabled />
            <Select
              label="Catégorie"
              placeholder="Choisir une catégorie"
              options={[
                { value: 'food', label: 'Agroalimentaire' },
                { value: 'textile', label: 'Textile' },
                { value: 'build', label: 'BTP & matériaux' },
              ]}
            />
            <Select
              label="Unité"
              error="Choisissez une unité."
              placeholder="Choisir"
              options={[
                { value: 'kg', label: 'Kilogramme' },
                { value: 'box', label: 'Carton' },
              ]}
            />
          </div>
          <div className="mt-6">
            <SearchBar onSearch={(query) => toast.info('Recherche', { description: `« ${query} »` })} />
          </div>
        </Section>

        <Section title="Badges">
          <div className="flex flex-wrap gap-2">
            <Badge>Brouillon</Badge>
            <Badge variant="primary">Nouveau</Badge>
            <Badge variant="accent">Promo</Badge>
            <Badge variant="success" dot>Livré</Badge>
            <Badge variant="warning" dot>En attente</Badge>
            <Badge variant="danger" dot>Annulé</Badge>
            <Badge variant="info" dot>En transit</Badge>
          </div>
        </Section>

        <Section title="Cartes">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader title="Carte statique" description="Bordure, rayon et ombre standard." />
              <p className="mt-4 text-small text-content-secondary">Pour regrouper un contenu.</p>
            </Card>
            <Card as="a" href="#top" interactive>
              <CardHeader title="Carte interactive" description="Survolez ou tabulez." action={<Badge variant="primary">Lien</Badge>} />
              <p className="mt-4 text-small text-content-secondary">Élévation au survol.</p>
            </Card>
            <Card>
              <CardHeader title="Avec pied" />
              <p className="mt-2 text-small text-content-secondary">Actions alignées à droite.</p>
              <CardFooter>
                <Button variant="ghost" size="sm">Annuler</Button>
                <Button size="sm">Valider</Button>
              </CardFooter>
            </Card>
          </div>
        </Section>

        <Section title="Superpositions">
          <div className="flex flex-wrap items-start gap-3">
            <Button onClick={() => setModalOpen(true)}>Ouvrir la modale</Button>
            <Dropdown
              label="Actions"
              items={[
                { label: 'Modifier', onSelect: () => toast.info('Modifier') },
                { label: 'Dupliquer', onSelect: () => toast.info('Dupliquer') },
                { label: 'Archiver', disabled: true },
                { separator: true },
                { label: 'Supprimer', danger: true, onSelect: () => toast.danger('Supprimé') },
              ]}
            />
            <Button variant="outline" onClick={() => toast.success('Commande envoyée', { description: 'Le fournisseur a été notifié.' })}>
              Toast succès
            </Button>
            <Button variant="outline" onClick={() => toast.warning('Stock faible', { description: 'Il reste 12 unités.' })}>
              Toast alerte
            </Button>
            <Button variant="outline" onClick={() => toast.danger('Paiement refusé', { description: 'Vérifiez vos informations.' })}>
              Toast erreur
            </Button>
          </div>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Demander un devis"
            description="Le fournisseur vous répondra sous 24 h."
            footer={
              <>
                <Button variant="outline" onClick={() => setModalOpen(false)}>Annuler</Button>
                <Button onClick={() => { setModalOpen(false); toast.success('Demande envoyée'); }}>Envoyer</Button>
              </>
            }
          >
            <div className="space-y-4">
              <Input label="Quantité" type="number" min="1" defaultValue="100" />
              <Select label="Délai souhaité" options={[{ value: '1w', label: '1 semaine' }, { value: '2w', label: '2 semaines' }]} />
            </div>
          </Modal>
        </Section>

        <Section title="Fil d'Ariane" description="Breadcrumbs : le dernier élément est la page courante.">
          <Breadcrumbs
            items={[{ label: 'Accueil', to: '/' }, { label: 'Catégories', to: '/categories' }, { label: 'Boissons' }]}
          />
        </Section>

        <Section title="Pagination">
          <Pagination page={page} totalPages={12} onPageChange={setPage} />
        </Section>

        <Section title="Chargement et états vides">
          <div className="grid gap-5 md:grid-cols-3">
            <Card className="flex items-center justify-center gap-4">
              <LoadingSpinner size="sm" />
              <LoadingSpinner />
              <LoadingSpinner size="lg" />
            </Card>
            <Card aria-busy="true">
              <div className="flex items-center gap-3">
                <Skeleton variant="circle" className="h-10 w-10" />
                <div className="flex-1 space-y-2">
                  <Skeleton variant="text" className="w-1/2" />
                  <Skeleton variant="text" className="w-1/3" />
                </div>
              </div>
              <Skeleton variant="text" lines={3} className="mt-4" />
            </Card>
            <Card padding="none">
              <EmptyState
                title="Aucun produit"
                description="Aucun résultat ne correspond à vos filtres."
                action={<Button variant="outline" size="sm">Réinitialiser les filtres</Button>}
              />
            </Card>
          </div>
        </Section>

        <Section
          title="Animations"
          description="styles/motion.css + components/motion. Avec « réduire les animations » activé, tout est visible et statique."
        >
          <MotionPreview />
        </Section>
      </main>
    </div>
  );
}
