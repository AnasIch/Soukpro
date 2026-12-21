import { Link } from 'react-router-dom';
import { Stagger, StaggerItem } from 'components/motion';
import { SupplierCard } from 'components/supplier/SupplierCard';
import { Button, ArrowRightIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { SectionHeader } from './SectionHeader';

export function SuppliersSection() {
  const { recommendedSuppliers } = useCatalogue();
  return (
    <section id="fournisseurs" aria-labelledby="suppliers-title" className="scroll-mt-20 py-section">
      <div className="container-page">
        <SectionHeader
          id="suppliers-title"
          eyebrow="Fournisseurs recommandés"
          title="Des partenaires fiables partout au Maroc"
          description="Chaque fournisseur vérifié a fait l'objet d'un contrôle de ses documents légaux et de son activité."
          action={
            <Button as={Link} to={ROUTES.suppliers} variant="outline" rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
              Tous les fournisseurs
            </Button>
          }
        />
        <Stagger as="ul" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {recommendedSuppliers.map((supplier) => (
            <StaggerItem as="li" key={supplier.id}>
              <SupplierCard supplier={supplier} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
