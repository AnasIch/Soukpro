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
  Sheet,
  Skeleton,
  SkeletonCard,
  StatusBadge,
} from 'components/ui';
import { Sidebar } from 'components/layout/Sidebar';
import { useToast } from 'context/ToastContext';
import { adminNavigation } from 'data/dashboard';
import { ORDER_STATUS_ORDER } from 'data/orderStatuses';
import { CategoryCard, CategoryCardSkeleton } from 'components/category/CategoryCard';
import { FamilyHeader } from 'components/category/FamilyHeader';
import { useCatalogue } from 'hooks/useCatalogue';
import { AdminPreview } from './AdminPreview';
import { DashboardPreview } from './DashboardPreview';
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
  { group: 'Graphiques (ordre fixe des séries)', items: [
    ['chart-1', 'bg-chart-1'], ['chart-2', 'bg-chart-2'], ['chart-3', 'bg-chart-3'],
    ['chart-4', 'bg-chart-4'], ['chart-5', 'bg-chart-5'],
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
  const { categoryFamilies } = useCatalogue();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(4);
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const fakeSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Enregistré', { description: 'Vos modifications ont été enregistrées.' });
    }, 1200);
  };

  return (
    <div className="min-h-screen lg:flex">
      {/* Dashboard sidebar (components/layout/Sidebar), collapsible */}
      <div className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:shrink-0">
        <Sidebar sections={adminNavigation} collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} label="Exemple de barre latérale" />
      </div>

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
            <Button variant="accent">Accent</Button>
            <Button variant="danger">Supprimer</Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-card bg-navy p-5">
            <Button variant="inverse">Inverse</Button>
            <Button variant="inverse-outline">Inverse contour</Button>
            <Button variant="accent">Accent sur navy</Button>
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
            <Badge variant="primary" size="md">Taille md</Badge>
          </div>
          <p className="mt-6 text-label text-content">StatusBadge (cycle d'une commande, une par fournisseur)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ORDER_STATUS_ORDER.map((status) => (
              <StatusBadge key={status} status={status} />
            ))}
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
            <div className="rounded-card bg-gradient-to-br from-primary-700 via-primary-500 to-accent-400 p-5 sm:col-span-2 lg:col-span-1">
              <Card variant="glass">
                <CardHeader title="Carte glass" description="surface-raised translucide, flou, bordure claire." />
                <p className="mt-4 text-small text-content-secondary">Pour les panneaux sur photo ou dégradé.</p>
              </Card>
            </div>
            <Card variant="muted">
              <CardHeader title="Carte muted" description="Fond surface-muted, sans ombre." />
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
            <Button variant="outline" onClick={() => setSheetOpen(true)}>Ouvrir le panneau (Sheet)</Button>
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

        <Sheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          title="Filtres"
          description="Panneau latéral à droite dès sm, en bas sur mobile."
          footer={<Button onClick={() => setSheetOpen(false)}>Appliquer</Button>}
        >
          <div className="space-y-4">
            <Input label="Ville" placeholder="Ex. Casablanca" />
            <Select label="Statut" options={ORDER_STATUS_ORDER.map((value) => ({ value, label: value }))} />
          </div>
        </Sheet>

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
            <SkeletonCard />
            <Card padding="none" className="md:col-span-2">
              <EmptyState
                tone="danger"
                title="Impossible de charger les produits"
                description="Vérifiez votre connexion puis réessayez."
                action={<Button variant="outline" size="sm">Réessayer</Button>}
              />
            </Card>
          </div>
        </Section>

        <Section
          title="Catégories"
          description="FamilyHeader et CategoryCard (sans photo) : variante par défaut (page /categories), compacte (accueil, menu de la navbar) et squelette."
        >
          <FamilyHeader family={categoryFamilies[0]} as="h3" />
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categoryFamilies[0].categories.slice(0, 3).map((category) => (
              <li key={category.slug}>
                <CategoryCard category={category} />
              </li>
            ))}
            <li>
              <CategoryCardSkeleton />
            </li>
          </ul>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categoryFamilies.slice(1).map((family) => (
              <li key={family.id}>
                <CategoryCard category={family.categories[0]} variant="compact" />
              </li>
            ))}
            <li>
              <CategoryCardSkeleton variant="compact" />
            </li>
          </ul>
        </Section>

        <Section title="Tableau de bord" description="StatCard (compteur), DataTable (lignes en cascade, tri, chargement, vide, erreur), DashboardTopbar (glass).">
          <DashboardPreview />
        </Section>

        <Section
          title="Administration"
          description="components/admin (shadcn/ui + TanStack Table + Recharts) : AdminPageHeader, AdminStatCard, ChartCard, DataTable, ConfirmDialog, StatusBadge, MoneyText. Basculez l'état pour voir chargement, vide et erreur."
        >
          <AdminPreview />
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
