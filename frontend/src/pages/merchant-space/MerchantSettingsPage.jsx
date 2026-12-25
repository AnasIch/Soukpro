import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { PasswordForm, ProfileForm, SettingsSection } from 'components/admin/SettingsSections';
import { DeliveryForm } from 'components/merchant-space/DeliveryForm';

/** /espace-commercant/parametres: the merchant's account and its usual delivery address. */
export default function MerchantSettingsPage() {
  return (
    <div className="flex flex-col gap-8">
      <title>Paramètres · Espace commerçant SoukPro</title>
      <AdminPageHeader title="Paramètres" description="Votre compte et l’adresse où vos fournisseurs livrent." />

      <SettingsSection
        id="parametres-profil"
        title="Profil"
        description="Votre nom et votre email de connexion. Vos fournisseurs voient ce nom et ce téléphone sur vos commandes."
      >
        <ProfileForm />
      </SettingsSection>

      <SettingsSection
        id="parametres-livraison"
        title="Adresse de livraison"
        description="Proposée à chaque commande ; vous pouvez la changer au moment de commander."
      >
        <DeliveryForm />
      </SettingsSection>

      <SettingsSection
        id="parametres-mot-de-passe"
        title="Mot de passe"
        description="Choisissez un mot de passe que vous n’utilisez nulle part ailleurs."
      >
        <PasswordForm />
      </SettingsSection>
    </div>
  );
}
