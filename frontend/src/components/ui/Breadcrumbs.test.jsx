import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Breadcrumbs } from './Breadcrumbs';

test('links every level but the current page', () => {
  render(
    <MemoryRouter>
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Catégories', to: '/categories' }, { label: 'Boissons' }]} />
    </MemoryRouter>
  );
  expect(screen.getByRole('link', { name: 'Accueil' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: 'Catégories' })).toHaveAttribute('href', '/categories');
  expect(screen.getByText('Boissons')).toHaveAttribute('aria-current', 'page');
  expect(screen.queryByRole('link', { name: 'Boissons' })).not.toBeInTheDocument();
});
