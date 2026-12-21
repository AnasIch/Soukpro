import { fireEvent, render, screen } from '@testing-library/react';
import { SearchBar } from './SearchBar';

test('submits the trimmed query and can be cleared', () => {
  const onSearch = jest.fn();
  render(<SearchBar onSearch={onSearch} />);
  const input = screen.getByRole('searchbox', { name: 'Rechercher' });
  fireEvent.change(input, { target: { value: '  huile d’olive ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Rechercher' }));
  expect(onSearch).toHaveBeenCalledWith('huile d’olive');

  fireEvent.click(screen.getByRole('button', { name: 'Effacer la recherche' }));
  expect(input).toHaveValue('');
  expect(input).toHaveFocus();
});
