import { fireEvent, render, screen } from '@testing-library/react';
import { Pagination } from './Pagination';

test('marks the current page and navigates', () => {
  const onPageChange = jest.fn();
  render(<Pagination page={1} totalPages={10} onPageChange={onPageChange} />);
  expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('button', { name: 'Page précédente' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Page suivante' }));
  fireEvent.click(screen.getByRole('button', { name: 'Page 3' }));
  expect(onPageChange.mock.calls).toEqual([[2], [3]]);
});

test('renders nothing for a single page', () => {
  const { container } = render(<Pagination page={1} totalPages={1} onPageChange={jest.fn()} />);
  expect(container).toBeEmptyDOMElement();
});
