import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { PasswordForm, ProfileForm, SettingsSection } from 'components/admin/SettingsSections';
import { Button } from 'components/ui';
import { SUPPLIER_ROUTES } from 'data/supplierNavigation';

/** /espace-fournisseur/parametres: the supplier's own account (the person who signs in); the company has its own page. */
export default function SupplierSettingsPage() {
  return (
    <div className="flex flex-col gap-8">
      <title>Paramètres · Espace fournisseur SoukPro</title>
      <AdminPageHeader title="Paramètres" description="Votre compte personnel : la personne qui se connecte à l’espace fournisseur." />

      <SettingsSection
        id="parametres-profil"
        title="Profil"
        description="Votre nom et votre email de connexion. SoukPro vous écrit à cette adresse au sujet de votre compte."
      >
        <ProfileForm />
      </SettingsSection>

      <SettingsSection
        id="parametres-mot-de-passe"
        title="Mot de passe"
        description="Choisissez un mot de passe que vous n’utilisez nulle part ailleurs."
      >
        <PasswordForm />
      </SettingsSection>

      <SettingsSection
        id="parametres-entreprise"
        title="Entreprise"
        description="Le nom, la ville, le téléphone et la présentation vus par les commerçants."
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-small text-content-secondary">Ces informations se modifient dans « Mon entreprise », avec un aperçu de votre page publique.</p>
          <Button as={Link} to={SUPPLIER_ROUTES.company} variant="outline" size="sm" leftIcon={<Building2 className="h-4 w-4" />}>
            Modifier mon entreprise
          </Button>
        </div>
      </SettingsSection>
    </div>
  );
}
