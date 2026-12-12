import { render, screen } from '@testing-library/react';
import { Input } from './Input';
import { Select } from './Select';

test('label is linked to the input and the hint describes it', () => {
  render(<Input label="E-mail" hint="Adresse professionnelle" />);
  const input = screen.getByLabelText('E-mail');
  expect(input).toHaveAccessibleDescription('Adresse professionnelle');
  expect(input).not.toHaveAttribute('aria-invalid');
});

test('error state is announced and replaces the hint', () => {
  render(<Input label="ICE" hint="15 chiffres" error="ICE invalide" />);
  const input = screen.getByLabelText('ICE');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription('ICE invalide');
  expect(screen.queryByText('15 chiffres')).not.toBeInTheDocument();
});

test('disabled input is disabled', () => {
  render(<Input label="Ville" disabled />);
  expect(screen.getByLabelText('Ville')).toBeDisabled();
});

test('select shows its placeholder first', () => {
  render(
    <Select label="Catégorie" placeholder="Choisir" options={[{ value: 'a', label: 'Textile' }]} />
  );
  expect(screen.getByLabelText('Catégorie')).toHaveValue('');
  expect(screen.getByRole('option', { name: 'Textile' })).toBeInTheDocument();
});
