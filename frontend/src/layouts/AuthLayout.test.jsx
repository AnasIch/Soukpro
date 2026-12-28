import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from 'context/AuthContext';
import { CartProvider } from 'context/CartContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { DEMO_ACCOUNT } from 'services/authService';

// Some tests end on the full landing page, which is slow to render under
// parallel test load.
jest.setTimeout(20000);
const SLOW = { timeout: 8000 };

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname + location.search}</output>;
}

const renderAt = async (path) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <AppRoutes />
              <LocationProbe />
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </MemoryRouter>
  );
  await act(() => Promise.resolve());
};

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const location = () => screen.getByTestId('location').textContent;
const heading = (name) => screen.findByRole('heading', { level: 1, name });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('login', () => {
  test('shows the split screen with promo and form', async () => {
    await renderAt('/connexion');
    expect(screen.getByRole('heading', { level: 1, name: 'Bienvenue sur SoukPro' })).toBeInTheDocument();
    expect(screen.getByText('Simplifiez vos achats professionnels.')).toBeInTheDocument();
    expect(screen.getByLabelText(/Email ou identifiant/)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Se souvenir de moi' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Continuer avec Google' })).toBeInTheDocument();
  });

  test('validates required fields and email format', async () => {
    await renderAt('/connexion');
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(screen.getByText('Saisissez votre email ou votre identifiant.')).toBeInTheDocument();
    expect(screen.getByText('Saisissez votre mot de passe.')).toBeInTheDocument();
    expect(screen.getByLabelText(/Email ou identifiant/)).toHaveFocus();

    type(/Email ou identifiant/, 'nom@invalide');
    expect(screen.getByText(/adresse email valide/)).toBeInTheDocument();
  });

  test('shows an error for wrong credentials', async () => {
    await renderAt('/connexion');
    type(/Email ou identifiant/, DEMO_ACCOUNT.email);
    type(/^Mot de passe/, 'mauvais-mot-de-passe');
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('incorrect');
  });

  test('signs in with the demo account, then lands on the merchant space', async () => {
    await renderAt('/connexion');
    fireEvent.click(screen.getByRole('button', { name: 'Remplir avec le compte de démo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    await waitFor(() => expect(location()).toBe('/espace-commercant'), SLOW);
    expect(await screen.findByRole('button', { name: `Compte de ${DEMO_ACCOUNT.name}` }, SLOW)).toBeInTheDocument();
    expect(localStorage.getItem('soukpro.session')).toContain(DEMO_ACCOUNT.email);
  });

  test('accepts a username as identifier', async () => {
    await renderAt('/connexion');
    type(/Email ou identifiant/, 'demo');
    type(/^Mot de passe/, DEMO_ACCOUNT.password);
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    await waitFor(() => expect(location()).toBe('/espace-commercant'), SLOW);
  });
});

describe('transitions between screens', () => {
  test('Créer un compte → role selection → back to login, in the same shell', async () => {
    await renderAt('/connexion');
    const promo = screen.getByRole('complementary', { name: 'SoukPro' });

    fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name: 'Créer un compte' }));
    expect(await heading('Créer votre compte')).toHaveFocus();
    expect(location()).toBe('/inscription');
    expect(screen.getByRole('complementary', { name: 'SoukPro' })).toBe(promo); // not remounted
    expect(screen.getByText('Rejoignez le souk des professionnels.')).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole('main')).getByRole('link', { name: 'Retour à la connexion' }));
    expect(await heading('Bienvenue sur SoukPro')).toHaveFocus();
    expect(location()).toBe('/connexion');
  });

  test('forgot password: validation, sent state, back to login keeps the email', async () => {
    await renderAt('/connexion');
    fireEvent.click(screen.getByRole('link', { name: 'Mot de passe oublié ?' }));
    await heading('Mot de passe oublié ?');

    fireEvent.click(screen.getByRole('button', { name: 'Envoyer le lien' }));
    expect(screen.getByText('Saisissez votre adresse email.')).toBeInTheDocument();

    type(/Adresse email/, 'achat@epicerie.ma');
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer le lien' }));
    await heading('Vérifiez votre boîte mail');

    fireEvent.click(screen.getAllByRole('link', { name: 'Retour à la connexion' }).at(-1));
    await heading('Bienvenue sur SoukPro');
    expect(screen.getByLabelText(/Email ou identifiant/)).toHaveValue('achat@epicerie.ma');
  });
});

describe('registration', () => {
  test('choose a role, then switch merchant ↔ supplier keeping shared fields', async () => {
    await renderAt('/inscription');
    const continueButton = screen.getByRole('button', { name: /Continuer/ });
    expect(continueButton).toBeDisabled();

    fireEvent.click(screen.getByRole('radio', { name: /Je suis commerçant/ }));
    fireEvent.click(continueButton);
    await heading('Créer votre compte commerçant');
    expect(location()).toBe('/inscription?profil=commercant');
    expect(screen.getByLabelText(/Nom du commerce/)).toBeInTheDocument();

    type(/Email professionnel/, 'a@b.ma');
    fireEvent.click(screen.getByRole('radio', { name: /Fournisseur/ }));
    await heading('Créer votre compte fournisseur');
    expect(screen.getByLabelText(/Nom de l'entreprise/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Description de l'activité/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email professionnel/)).toHaveValue('a@b.ma');
  });

  test('merchant form validates, then creates an account that can sign in', async () => {
    await renderAt('/inscription?profil=commercant');
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
    expect(screen.getAllByText('Ce champ est obligatoire.').length).toBeGreaterThan(0);
    expect(screen.getByText("Vous devez accepter les conditions d'utilisation.")).toBeInTheDocument();
    expect(screen.getByLabelText(/Nom complet/)).toHaveFocus();

    type(/Nom complet/, 'Karim Idrissi');
    type(/Nom du commerce/, 'Supérette Atlas');
    type(/Email professionnel/, 'karim@atlas.ma');
    type(/Téléphone/, '0612345678');
    type(/Ville/, 'Rabat');
    type(/Type de commerce/, 'Épicerie');
    type(/^Mot de passe/, 'court');
    type(/Confirmer le mot de passe/, 'autre');
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
    expect(screen.getByText('Au moins 8 caractères, dont une lettre et un chiffre.')).toBeInTheDocument();
    expect(screen.getByText('Les mots de passe ne correspondent pas.')).toBeInTheDocument();

    type(/^Mot de passe/, 'Atlas2026');
    type(/Confirmer le mot de passe/, 'Atlas2026');
    fireEvent.click(screen.getByRole('checkbox', { name: /conditions d'utilisation/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
    await heading('Votre compte est créé');

    fireEvent.click(within(screen.getByRole('main')).getAllByRole('link', { name: 'Se connecter' }).at(-1));
    await heading('Bienvenue sur SoukPro');
    expect(screen.getByLabelText(/Email ou identifiant/)).toHaveValue('karim@atlas.ma');
    type(/^Mot de passe/, 'Atlas2026');
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
    await waitFor(() => expect(location()).toBe('/espace-commercant'), SLOW);
  });

  test('supplier form requires its own fields and rejects a taken email', async () => {
    await renderAt('/inscription?profil=fournisseur');
    type(/Nom de l'entreprise/, 'Comptoir Atay');
    type(/Personne à contacter/, 'Salma Bennani');
    type(/Email professionnel/, DEMO_ACCOUNT.email);
    type(/Téléphone/, '+212522123456');
    type(/Adresse professionnelle/, 'Zone industrielle, lot 12');
    type(/Ville/, 'Casablanca');
    type(/Secteur d'activité/, 'electronique-informatique');
    type(/Description de l'activité/, 'Trop court');
    type(/^Mot de passe/, 'Atay2026x');
    type(/Confirmer le mot de passe/, 'Atay2026x');
    fireEvent.click(screen.getByRole('checkbox', { name: /conditions d'utilisation/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
    expect(screen.getByText('20 caractères minimum.')).toBeInTheDocument();

    type(/Description de l'activité/, 'Thé, sucre et épices en gros pour tout le Maroc.');
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Un compte existe déjà');
  });
});
