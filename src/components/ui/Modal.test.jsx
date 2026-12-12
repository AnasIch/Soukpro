import { fireEvent, render, screen } from '@testing-library/react';
import { Modal } from './Modal';

const renderModal = (props = {}) =>
  render(
    <Modal open onClose={jest.fn()} title="Demander un devis" description="Réponse sous 24 h" {...props}>
      <input aria-label="Quantité" />
    </Modal>
  );

test('renders an accessible dialog and moves focus inside', () => {
  renderModal();
  const dialog = screen.getByRole('dialog', { name: 'Demander un devis' });
  expect(dialog).toHaveAttribute('aria-modal', 'true');
  expect(dialog).toHaveAccessibleDescription('Réponse sous 24 h');
  expect(dialog).toContainElement(document.activeElement);
  expect(document.body.style.overflow).toBe('hidden');
});

test('Escape and the close button call onClose', () => {
  const onClose = jest.fn();
  renderModal({ onClose });
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
  expect(onClose).toHaveBeenCalledTimes(2);
});

test('renders nothing when closed', () => {
  render(<Modal open={false} onClose={jest.fn()} title="Caché" />);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
