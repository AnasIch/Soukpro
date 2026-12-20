import { act, render, screen } from '@testing-library/react';
import App from './App';

test('renders the landing page with its main heading', async () => {
  render(<App />);
  await act(async () => {});
  expect(screen.getByRole('heading', { level: 1, name: /meilleurs fournisseurs/i })).toBeInTheDocument();
});
