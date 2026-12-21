import { fireEvent, render, screen } from '@testing-library/react';
import { Checkbox } from './Checkbox';
import { PasswordInput } from './PasswordInput';
import { Textarea } from './Textarea';

test('PasswordInput toggles visibility', () => {
  render(<PasswordInput label="Mot de passe" defaultValue="secret12" />);
  const input = screen.getByLabelText('Mot de passe');
  expect(input).toHaveAttribute('type', 'password');
  fireEvent.click(screen.getByRole('button', { name: 'Afficher le mot de passe' }));
  expect(input).toHaveAttribute('type', 'text');
  expect(screen.getByRole('button', { name: 'Masquer le mot de passe' })).toHaveAttribute('aria-pressed', 'true');
});

test('Textarea shows its error and a character counter', () => {
  render(<Textarea label="Description" error="Trop court." value="abc" maxLength={300} onChange={() => {}} />);
  expect(screen.getByLabelText('Description')).toHaveAccessibleDescription('Trop court.');
  expect(screen.getByText('3/300')).toBeInTheDocument();
});

test('Checkbox ties its error to the input', () => {
  render(<Checkbox label="J'accepte" error="Obligatoire." />);
  expect(screen.getByRole('checkbox', { name: "J'accepte" })).toHaveAccessibleDescription('Obligatoire.');
});
