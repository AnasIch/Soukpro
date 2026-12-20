import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Store } from 'lucide-react';
import { StatusBadge } from 'components/ui';
import { AdminStatCard } from './AdminStatCard';
import { ChartCard } from './ChartCard';
import { ConfirmDialog } from './ConfirmDialog';
import { DataTable } from './DataTable';
import { MoneyText } from './MoneyText';

const normalize = (text) => text.replace(/[\u202f\u00a0]/g, ' ');

const rows = [
  { id: 'a', name: 'Huilerie Fès', city: 'Fès', total: 300 },
  { id: 'b', name: 'Comptoir Atlas', city: 'Casablanca', total: 1200 },
  { id: 'c', name: 'Bazar Souss', city: 'Agadir', total: 50 },
];
const columns = [
  { accessorKey: 'name', header: 'Nom' },
  { accessorKey: 'city', header: 'Ville' },
  { accessorKey: 'total', header: 'Total', meta: { align: 'end' } },
];
const names = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent);

describe('DataTable', () => {
  test('sorts with aria-sort and pages through rows', () => {
    render(<DataTable caption="Fournisseurs" columns={columns} data={rows} pageSize={2} />);
    expect(screen.getByRole('table', { name: 'Fournisseurs' })).toBeInTheDocument();

    // Numbers sort largest first on the first click, text A to Z.
    fireEvent.click(screen.getByRole('button', { name: /Total/ }));
    expect(names()).toEqual(['Comptoir Atlas', 'Huilerie Fès']);
    expect(screen.getByRole('columnheader', { name: /Total/ })).toHaveAttribute('aria-sort', 'descending');
    expect(screen.getByText('1–2 sur 3 résultats')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Page suivante' }));
    expect(names()).toEqual(['Bazar Souss']);

    fireEvent.click(screen.getByRole('button', { name: /Nom/ }));
    expect(screen.getByRole('columnheader', { name: /Nom/ })).toHaveAttribute('aria-sort', 'ascending');
  });

  test('searches without accents and offers to clear when nothing matches', () => {
    render(<DataTable columns={columns} data={rows} getSearchText={(row) => `${row.name} ${row.city}`} />);
    const search = screen.getByRole('searchbox', { name: 'Rechercher dans le tableau' });

    fireEvent.change(search, { target: { value: 'fes' } });
    expect(names()).toEqual(['Huilerie Fès']);

    fireEvent.change(search, { target: { value: 'introuvable' } });
    expect(screen.getByRole('heading', { name: 'Aucun résultat' })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Effacer les filtres' })[0]);
    expect(names()).toHaveLength(3);
  });

  test('shows the empty, loading and error states', () => {
    const { rerender } = render(<DataTable columns={columns} data={[]} emptyState={{ title: 'Aucun fournisseur' }} />);
    expect(screen.getByRole('heading', { name: 'Aucun fournisseur' })).toBeInTheDocument();

    rerender(<DataTable columns={columns} data={[]} loading />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');

    const onRetry = jest.fn();
    rerender(<DataTable columns={columns} data={rows} error="Hors ligne" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Hors ligne');
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onRetry).toHaveBeenCalled();
  });

  test('opens the row actions menu without triggering the row click', async () => {
    const onRowClick = jest.fn();
    const onSelect = jest.fn();
    render(
      <DataTable
        columns={columns}
        data={rows.slice(0, 1)}
        onRowClick={onRowClick}
        rowActions={() => [{ label: 'Suspendre', onSelect }]}
      />
    );
    const trigger = screen.getByRole('button', { name: 'Actions pour Huilerie Fès' });
    fireEvent.keyDown(trigger, { key: 'Enter' });
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Suspendre' }));
    expect(onSelect).toHaveBeenCalled();
    expect(onRowClick).not.toHaveBeenCalled();
  });
});

describe('ConfirmDialog', () => {
  test('waits for onConfirm, then closes', async () => {
    let resolve;
    const onConfirm = jest.fn(() => new Promise((done) => (resolve = done)));
    const onOpenChange = jest.fn();
    render(
      <ConfirmDialog open onOpenChange={onOpenChange} title="Suspendre ce compte ?" confirmLabel="Suspendre" onConfirm={onConfirm} />
    );
    expect(screen.getByRole('alertdialog', { name: 'Suspendre ce compte ?' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Suspendre' }));
    expect(onConfirm).toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();

    await act(async () => resolve());
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  test('stays open when onConfirm fails', async () => {
    const onOpenChange = jest.fn();
    render(
      <ConfirmDialog open onOpenChange={onOpenChange} title="Rejeter ?" confirmLabel="Rejeter" onConfirm={() => Promise.reject(new Error('x'))} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Rejeter' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Rejeter' })).not.toBeDisabled());
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe('ChartCard', () => {
  const table = { caption: 'Commandes par mois', columns: [{ key: 'month', header: 'Mois' }, { key: 'orders', header: 'Commandes' }], rows: [{ month: 'Déc.', orders: 19 }] };

  test('swaps the chart for a data table', () => {
    render(
      <ChartCard title="Commandes par mois" table={table}>
        <div>graphique</div>
      </ChartCard>
    );
    expect(screen.getByRole('region', { name: 'Commandes par mois' })).toHaveTextContent('graphique');
    fireEvent.click(screen.getByRole('button', { name: 'Voir les données' }));
    expect(screen.getByRole('table', { name: 'Commandes par mois' })).toHaveTextContent('19');
  });

  test('shows the empty and error states', () => {
    const { rerender } = render(<ChartCard title="Ventes" empty />);
    expect(screen.getByRole('heading', { name: 'Pas encore de données' })).toBeInTheDocument();
    rerender(<ChartCard title="Ventes" error="Hors ligne" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Hors ligne');
  });
});

test('AdminStatCard links to its page and formats money', () => {
  render(
    <MemoryRouter>
      <AdminStatCard label="Fournisseurs" value={4} icon={Store} to="/admin/fournisseurs" />
      <AdminStatCard label="Chiffre d’affaires" value={1200} format="money" />
    </MemoryRouter>
  );
  expect(screen.getByRole('link', { name: /Fournisseurs/ })).toHaveAttribute('href', '/admin/fournisseurs');
  expect(screen.getAllByText(/MAD/).some((node) => normalize(node.textContent) === '1 200 MAD')).toBe(true);
});

test('MoneyText formats dirhams, with a dash for missing values', () => {
  const { container } = render(
    <>
      <MoneyText value={12480.5} />
      <MoneyText value={12480.5} rounded />
      <MoneyText value={null} />
    </>
  );
  expect(normalize(container.textContent)).toBe('12 480,50 MAD12 481 MAD—');
});

test('StatusBadge covers orders, suppliers and users', () => {
  render(
    <>
      <StatusBadge status="ACCEPTED" />
      <StatusBadge status="REFUSED" />
      <StatusBadge kind="supplier" status="PENDING" />
      <StatusBadge kind="user" status="SUSPENDED" />
    </>
  );
  ['Acceptée', 'Refusée', 'En attente', 'Suspendu'].forEach((label) => expect(screen.getByText(label)).toBeInTheDocument());
});
