import { act, render, screen } from '@testing-library/react';
import { CountUp } from './CountUp';

test('exposes the final value to screen readers', async () => {
  render(<CountUp value={25000} suffix="+" />);
  await act(async () => {});
  expect(screen.getByText(/^25\s000\+$/, { selector: '.sr-only' })).toBeInTheDocument();
});
