import { fireEvent, render, screen } from '@testing-library/react';
import { Sheet } from './Modal';
import { StatCard } from './StatCard';
import { StatusBadge } from './StatusBadge';

test('StatusBadge shows the French label of an order status', () => {
  render(<StatusBadge status="SHIPPED" />);
  expect(screen.getByText('Expédiée')).toBeInTheDocument();
});

test('StatCard shows the final value and the trend to screen readers', () => {
  render(<StatCard label="Commandes" value={1284} delta={12.4} />);
  expect(screen.getByText(/^1\s284$/, { selector: '.sr-only' })).toBeInTheDocument();
  expect(screen.getByText('En hausse de')).toBeInTheDocument();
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
