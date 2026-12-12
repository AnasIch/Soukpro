import { act, fireEvent, render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import { ToastProvider, useToast } from 'context/ToastContext';

function Trigger({ variant = 'success', duration }) {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast[variant]('Commande envoyée', { description: 'OK', duration })}>
      Notifier
    </button>
  );
}

test('shows a toast and closes it', async () => {
  render(
    <ToastProvider>
      <Trigger duration={Infinity} />
    </ToastProvider>
  );
  fireEvent.click(screen.getByRole('button', { name: 'Notifier' }));
  expect(screen.getByRole('status')).toHaveTextContent('Commande envoyée');
  fireEvent.click(screen.getByRole('button', { name: 'Fermer la notification' }));
  await waitForElementToBeRemoved(() => screen.queryByRole('status'));
});

test('danger toasts use role="alert"', () => {
  render(
    <ToastProvider>
      <Trigger variant="danger" />
    </ToastProvider>
  );
  fireEvent.click(screen.getByRole('button', { name: 'Notifier' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Commande envoyée');
});

test('auto-dismisses after its duration', async () => {
  jest.useFakeTimers();
  render(
    <ToastProvider>
      <Trigger duration={3000} />
    </ToastProvider>
  );
  fireEvent.click(screen.getByRole('button', { name: 'Notifier' }));
  act(() => {
    jest.advanceTimersByTime(3000);
  });
  jest.useRealTimers();
  await waitForElementToBeRemoved(() => screen.queryByRole('status'));
});

test('useToast outside the provider throws a clear error', () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<Trigger />)).toThrow('useToast must be used inside <ToastProvider>.');
  console.error.mockRestore();
});
