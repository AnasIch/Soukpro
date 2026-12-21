import { act, renderHook } from '@testing-library/react';
import { CART_KEY, CartProvider, useCart } from './CartContext';

const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;
const product = { id: 'huile-olive-5l', minQuantity: 4 };

beforeEach(() => window.localStorage.clear());

test('keeps the cart across reloads', () => {
  const first = renderHook(() => useCart(), { wrapper });
  act(() => first.result.current.addItem(product));
  act(() => first.result.current.addItems([{ productId: 'the-vert', quantity: 20 }, { productId: product.id, quantity: 4 }]));
  expect(JSON.parse(window.localStorage.getItem(CART_KEY))).toEqual({ [product.id]: 8, 'the-vert': 20 });
  first.unmount();

  const second = renderHook(() => useCart(), { wrapper });
  expect(second.result.current.items).toEqual({ [product.id]: 8, 'the-vert': 20 });
  expect(second.result.current.lineCount).toBe(2);
});

test('changes, removes and clears lines; ignores a damaged saved cart', () => {
  window.localStorage.setItem(CART_KEY, JSON.stringify({ a: 3, b: -1, c: 'x', d: 2.5 }));
  const { result } = renderHook(() => useCart(), { wrapper });
  expect(result.current.items).toEqual({ a: 3 });
  act(() => result.current.setQuantity('a', 12));
  act(() => result.current.setQuantity('e', 5));
  expect(result.current.items).toEqual({ a: 12, e: 5 });
  act(() => result.current.setQuantity('a', 0));
  expect(result.current.quantityOf('a')).toBe(0);
  act(() => result.current.removeItems(['e']));
  expect(result.current.lineCount).toBe(0);
  act(() => result.current.addItem(product, 6));
  act(() => result.current.clear());
  expect(result.current.items).toEqual({});
});
