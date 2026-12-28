import { Link } from 'react-router-dom';
import { Stagger, StaggerItem } from 'components/motion';
import { Button, ArrowRightIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { FeaturedSupplierCard } from './FeaturedSupplierCard';
import { SectionHeader } from './SectionHeader';

export function SuppliersSection() {
  const { recommendedSuppliers, getSupplierProducts } = useCatalogue();
  // A featured product shows the supplier at its best; otherwise its first one.
  const photoOf = (supplier) => {
    const products = getSupplierProducts(supplier.id);
    return (products.find((product) => product.featured) ?? products[0])?.photo;
  };
  return (
    <section id="fournisseurs" aria-labelledby="suppliers-title" className="scroll-mt-20 py-section">
      <div className="container-page">
        <SectionHeader
          id="suppliers-title"
          title="Fournisseurs en vedette"
          description="Chaque fournisseur vérifié a fait l'objet d'un contrôle de ses documents légaux et de son activité."
          action={
            <Button as={Link} to={ROUTES.suppliers} variant="outline" rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
              Tous les fournisseurs
            </Button>
          }
        />
        <Stagger as="ul" className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-5">
          {recommendedSuppliers.map((supplier) => (
            <StaggerItem as="li" key={supplier.id}>
              <FeaturedSupplierCard supplier={supplier} photo={photoOf(supplier)} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
