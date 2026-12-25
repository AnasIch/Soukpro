import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { CartProvider } from 'context/CartContext';
import { ToastProvider } from 'context/ToastContext';
import { INFO_PAGES } from 'data/infoPages';
import { AppRoutes } from 'routes/AppRoutes';
import { getDb, resetDb } from 'services/mock/db';

jest.setTimeout(20000);

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

beforeEach(() => resetDb(new Date()));

test.each(Object.values(INFO_PAGES).map((page) => [page.path, page]))('%s shows its sections with a table of contents', (path, page) => {
  renderAt(path);
  expect(screen.getByRole('heading', { level: 1, name: page.title })).toBeInTheDocument();
  const toc = screen.getByRole('navigation', { name: 'Sommaire' });
  page.sections.forEach((section) => {
    expect(within(toc).getByRole('link', { name: section.title })).toHaveAttribute('href', `#${section.id}`);
    expect(screen.getByRole('heading', { level: 2, name: section.title })).toBeInTheDocument();
  });
});

test('the help center filters questions, accents ignored', () => {
  renderAt('/aide');
  expect(screen.getByRole('heading', { level: 1, name: 'Centre d’aide' })).toBeInTheDocument();
  fireEvent.change(screen.getByRole('searchbox', { name: 'Rechercher dans l’aide' }), { target: { value: 'degressifs' } });
  expect(screen.getByText(/1 réponse pour « degressifs »/)).toBeInTheDocument();
  expect(screen.getByText('Comment fonctionnent les prix dégressifs ?')).toBeVisible();
  fireEvent.change(screen.getByRole('searchbox', { name: 'Rechercher dans l’aide' }), { target: { value: 'zzzz' } });
  expect(screen.getByText('Aucune question ne correspond')).toBeInTheDocument();
});

test('the contact form validates, then sends the message with a reference', async () => {
  renderAt('/contact');
  const form = screen.getByRole('form', { name: 'Nous contacter' });
  fireEvent.click(within(form).getByRole('button', { name: 'Envoyer' }));
  expect(await within(form).findByText('Indiquez votre nom.')).toBeInTheDocument();

  fireEvent.change(within(form).getByLabelText(/^Nom/), { target: { value: 'Karim Atlas' } });
  fireEvent.change(within(form).getByLabelText(/^Email/), { target: { value: 'karim@atlas.ma' } });
  fireEvent.change(within(form).getByLabelText(/Vous êtes/), { target: { value: 'commercant' } });
  fireEvent.change(within(form).getByLabelText(/Sujet/), { target: { value: 'litige' } });
  fireEvent.change(within(form).getByLabelText(/N° de commande/), { target: { value: 'CMD-2612-0001' } });
  fireEvent.change(within(form).getByLabelText(/Votre message/), { target: { value: 'Colis abîmé à la livraison, le fournisseur ne répond pas.' } });
  fireEvent.click(within(form).getByRole('button', { name: 'Envoyer' }));

  expect(await screen.findByRole('heading', { name: 'Message envoyé' })).toBeInTheDocument();
  expect(getDb().contactMessages.at(-1)).toMatchObject({ name: 'Karim Atlas', subject: 'litige', orderId: 'CMD-2612-0001' });
});

test('an unknown address shows the 404 page', () => {
  renderAt('/promotions');
  expect(screen.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument();
});
