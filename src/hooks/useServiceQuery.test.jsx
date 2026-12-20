import { render, screen, waitFor } from '@testing-library/react';
import { act } from 'react';
import { listSuppliers, suspendSupplier } from 'services/supplierService';
import { resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';
import { useServiceQuery } from './useServiceQuery';

function SupplierStatus() {
  const { data, loading, error } = useServiceQuery(listSuppliers);
  if (loading) return <p>Chargement</p>;
  if (error) return <p>{error.message}</p>;
  return <p>{data.find((supplier) => supplier.id === 'huilerie-zitoun').status}</p>;
}

beforeEach(() => {
  resetDb(new Date('2026-12-20T10:00:00'));
  saveSession({ user: { id: 'u-admin', role: 'admin' } }, true);
});
afterEach(clearSession);

test('loads, then refreshes when the data changes elsewhere', async () => {
  render(<SupplierStatus />);
  expect(screen.getByText('Chargement')).toBeInTheDocument();
  expect(await screen.findByText('APPROVED')).toBeInTheDocument();

  await act(() => suspendSupplier('huilerie-zitoun'));
  await waitFor(() => expect(screen.getByText('SUSPENDED')).toBeInTheDocument());
});
