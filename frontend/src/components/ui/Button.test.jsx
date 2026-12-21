import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';

test('renders a type="button" by default and handles clicks', () => {
  const onClick = jest.fn();
  render(<Button onClick={onClick}>Enregistrer</Button>);
  const button = screen.getByRole('button', { name: 'Enregistrer' });
  expect(button).toHaveAttribute('type', 'button');
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('loading disables the button and marks it busy', () => {
  render(<Button loading>Enregistrer</Button>);
  const button = screen.getByRole('button', { name: 'Enregistrer' });
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute('aria-busy', 'true');
});

test('applies the variant styles', () => {
  render(<Button variant="danger">Supprimer</Button>);
  expect(screen.getByRole('button')).toHaveClass('bg-danger');
});
