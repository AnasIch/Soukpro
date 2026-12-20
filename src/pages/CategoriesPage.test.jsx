import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { fetchCategoryFamilies, getCatalogue } from 'services/catalogueService';
import CategoriesPage from './CategoriesPage';

const { categoryFamilies } = getCatalogue();

jest.mock('services/catalogueService', () => ({
  ...jest.requireActual('services/catalogueService'),
  fetchCategoryFamilies: jest.fn(),
}));

const renderPage = () =>
  render(
    <MemoryRouter>
      <CategoriesPage />
    </MemoryRouter>
  );

test('shows skeletons while loading, then the families', async () => {
  let resolve;
  fetchCategoryFamilies.mockReturnValueOnce(new Promise((r) => (resolve = r)));
  renderPage();
  expect(screen.getByRole('status')).toHaveTextContent('Chargement des catégories');
  expect(screen.queryByRole('article')).not.toBeInTheDocument();

  await act(async () => resolve(categoryFamilies));
  expect(screen.getAllByRole('region')).toHaveLength(categoryFamilies.length);
});

test('shows an error with a retry that reloads', async () => {
  fetchCategoryFamilies.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(categoryFamilies);
  renderPage();
  await act(() => Promise.resolve());
  expect(screen.getByRole('alert')).toHaveTextContent('Impossible de charger les catégories');

  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Réessayer' })));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getAllByRole('region')).toHaveLength(categoryFamilies.length);
});

test('shows an empty state and no family chips when there are no categories', async () => {
  fetchCategoryFamilies.mockResolvedValueOnce([]);
  renderPage();
  await act(() => Promise.resolve());
  expect(screen.getByRole('heading', { name: 'Aucune catégorie pour le moment' })).toBeInTheDocument();
  expect(screen.queryByRole('navigation', { name: 'Familles de catégories' })).not.toBeInTheDocument();
});

test('every category has a short line of at most 70 characters and a family', () => {
  categoryFamilies.forEach((family) =>
    family.categories.forEach((category) => {
      expect(category.shortDescription.length).toBeLessThanOrEqual(70);
      expect(category.groupe).toBe(family.id);
    })
  );
});
