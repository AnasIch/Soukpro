import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Sidebar } from 'components/layout/Sidebar';
import { adminNavigation } from 'data/dashboard';
import { DataTable } from './DataTable';
import { Sheet } from './Modal';
import { StatCard } from './StatCard';
import { StatusBadge } from './StatusBadge';

const rows = [
  { id: 'A', name: 'Beta', total: 30 },
  { id: 'B', name: 'Alpha', total: 120 },
  { id: 'C', name: 'Gamma', total: 5 },
];
const columns = [
  { key: 'name', header: 'Nom', sortable: true },
  { key: 'total', header: 'Total', sortable: true, align: 'end' },
];
const names = () => screen.getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell')[0].textContent);

describe('DataTable', () => {
  test('sorts by a column and exposes aria-sort', () => {
    render(<DataTable caption="Démo" columns={columns} rows={rows} />);
    expect(screen.getByRole('table', { name: 'Démo' })).toBeInTheDocument();
    expect(names()).toEqual(['Beta', 'Alpha', 'Gamma']);

    fireEvent.click(screen.getByRole('button', { name: /Total/ }));
    expect(names()).toEqual(['Gamma', 'Beta', 'Alpha']);
    expect(screen.getByRole('columnheader', { name: /Total/ })).toHaveAttribute('aria-sort', 'ascending');

    fireEvent.click(screen.getByRole('button', { name: /Total/ }));
    expect(names()).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(screen.getByRole('columnheader', { name: /Total/ })).toHaveAttribute('aria-sort', 'descending');
  });

  test('shows the empty state', () => {
    render(<DataTable columns={columns} rows={[]} emptyState={{ title: 'Aucune commande' }} />);
    expect(screen.getByRole('heading', { name: 'Aucune commande' })).toBeInTheDocument();
  });

  test('shows an error with a retry button', () => {
    const onRetry = jest.fn();
    render(<DataTable columns={columns} rows={rows} error="Hors ligne" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Hors ligne');
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onRetry).toHaveBeenCalled();
  });

  test('marks the table busy while loading', () => {
    render(<DataTable columns={columns} rows={rows} loading />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
  });
});

test('StatusBadge shows the French label of an order status', () => {
  render(<StatusBadge status="SHIPPED" />);
  expect(screen.getByText('Expédiée')).toBeInTheDocument();
});

test('StatCard shows the final value and the trend to screen readers', () => {
  render(<StatCard label="Commandes" value={1284} delta={12.4} />);
  expect(screen.getByText(/^1\s284$/, { selector: '.sr-only' })).toBeInTheDocument();
  expect(screen.getByText('En hausse de')).toBeInTheDocument();
});

test('Sidebar marks the current page and keeps labels when collapsed', () => {
  render(
    <MemoryRouter initialEntries={['/admin/commandes']}>
      <Sidebar sections={adminNavigation} collapsed />
    </MemoryRouter>
  );
  const nav = screen.getByRole('navigation', { name: 'Navigation du tableau de bord' });
  expect(within(nav).getByRole('link', { name: /Commandes/ })).toHaveAttribute('aria-current', 'page');
  expect(within(nav).getByRole('link', { name: /Tableau de bord/ })).not.toHaveAttribute('aria-current');
});

test('Sheet is an accessible dialog that closes with Escape', () => {
  const onClose = jest.fn();
  render(
    <Sheet open onClose={onClose} title="Filtres">
      Contenu
    </Sheet>
  );
  const dialog = screen.getByRole('dialog', { name: 'Filtres' });
  fireEvent.keyDown(dialog, { key: 'Escape' });
  expect(onClose).toHaveBeenCalled();
});
