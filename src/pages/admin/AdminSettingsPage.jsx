import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { DemoDataPanel, PasswordForm, ProfileForm, SettingsSection } from 'components/admin/SettingsSections';
import { USE_MOCK } from 'services/api';

/** /admin/parametres: the admin's profile and password, and the demo data tools. */
export default function AdminSettingsPage() {
  return (
    <div className="flex flex-col gap-8">
      <title>Paramètres · Administration SoukPro</title>
      <AdminPageHeader title="Paramètres" description="Votre compte administrateur et les outils de la démonstration." />

      <SettingsSection
        id="parametres-profil"
        title="Profil"
        description="Votre nom et votre email apparaissent dans le menu du compte, en haut à droite."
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

      {USE_MOCK && (
        <SettingsSection
          id="parametres-demo"
          title="Données de démonstration"
          description="L’application tourne sur des données enregistrées dans ce navigateur, sans serveur."
          tone="danger"
        >
          <DemoDataPanel />
        </SettingsSection>
      )}
    </div>
  );
}
