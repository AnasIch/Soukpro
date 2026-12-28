import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BenefitsSection } from 'components/landing/BenefitsSection';
import { CategoriesSection } from 'components/landing/CategoriesSection';
import { CtaSection } from 'components/landing/CtaSection';
import { FeaturedProductsSection } from 'components/landing/FeaturedProductsSection';
import { HeroSection } from 'components/landing/HeroSection';
import { HowItWorksSection } from 'components/landing/HowItWorksSection';
import { StatsSection } from 'components/landing/StatsSection';
import { SuppliersSection } from 'components/landing/SuppliersSection';
import { WelcomeBackBanner } from 'components/landing/WelcomeBackBanner';
import { useAuth } from 'context/AuthContext';
import { PHOTOS } from 'data/images';
import { merchantBenefits, supplierBenefits } from 'data/landing';
import { ROUTES } from 'data/navigation';

export default function LandingPage() {
  const { hash } = useLocation();
  const { user } = useAuth();

  // Arriving from another page with /#section: scroll once it is rendered.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <title>SoukPro · Marketplace B2B de gros au Maroc</title>
      <HeroSection />
      <WelcomeBackBanner />
      <CategoriesSection />
      <SuppliersSection />
      <FeaturedProductsSection />
      <HowItWorksSection />
      <StatsSection />
      <BenefitsSection
        id="commercants"
        eyebrow="Pour les commerçants"
        title="Achetez plus malin, vendez plus"
        description="Boutiques de mode, téléphonie, déco, beauté : SoukPro simplifie tout votre approvisionnement."
        benefits={merchantBenefits}
        photo={PHOTOS.clothingStore}
        photoAlt="Boutique de vêtements bien approvisionnée"
        cta={user ? undefined : { label: 'Créer un compte commerçant', to: ROUTES.registerMerchant }}
      />
      <BenefitsSection
        id="fournisseurs-avantages"
        eyebrow="Pour les fournisseurs"
        title="Développez vos ventes en gros"
        description="Grossistes, fabricants et distributeurs : touchez de nouveaux clients sans effort commercial supplémentaire."
        benefits={supplierBenefits}
        photo={PHOTOS.warehouseStock}
        photoAlt="Entrepôt rempli de cartons prêts à être expédiés"
        cta={user ? undefined : { label: 'Devenir fournisseur', to: ROUTES.registerSupplier }}
        layout="panel"
      />
      <CtaSection />
    </>
  );
}
