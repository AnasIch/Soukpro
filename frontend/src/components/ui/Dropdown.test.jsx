import { fireEvent, render, screen } from '@testing-library/react';
import { Dropdown } from './Dropdown';

const setup = () => {
  const onEdit = jest.fn();
  const onDelete = jest.fn();
  render(
    <Dropdown
      label="Actions"
      items={[
        { label: 'Modifier', onSelect: onEdit },
        { label: 'Archiver', disabled: true },
        { separator: true },
        { label: 'Supprimer', danger: true, onSelect: onDelete },
      ]}
    />
  );
  return { onEdit, onDelete, trigger: screen.getByRole('button', { name: 'Actions' }) };
};

test('ArrowDown opens the menu and focuses the first item', () => {
  const { trigger } = setup();
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('menuitem', { name: 'Modifier' })).toHaveFocus();
});

test('arrow keys skip disabled items and wrap', () => {
  const { trigger } = setup();
  fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  const menu = screen.getByRole('menu');
  fireEvent.keyDown(menu, { key: 'ArrowDown' });
  expect(screen.getByRole('menuitem', { name: 'Supprimer' })).toHaveFocus();
  fireEvent.keyDown(menu, { key: 'ArrowDown' });
  expect(screen.getByRole('menuitem', { name: 'Modifier' })).toHaveFocus();
});

test('selecting an item runs it, closes and refocuses the trigger', () => {
  const { trigger, onDelete } = setup();
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole('menuitem', { name: 'Supprimer' }));
  expect(onDelete).toHaveBeenCalled();
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(trigger).toHaveFocus();
});

test('Escape closes the menu', () => {
  const { trigger } = setup();
  fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(trigger).toHaveFocus();
});

test('clicking outside closes the menu', () => {
  const { trigger } = setup();
  fireEvent.click(trigger);
  fireEvent.pointerDown(document.body);
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
});
