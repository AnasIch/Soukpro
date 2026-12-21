import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readStorage, writeStorage } from 'utils/storage';

const CartContext = createContext(null);

/** Where the cart is kept in the browser, so it survives a reload (visitors included). */
export const CART_KEY = 'soukpro.cart';

/** The saved cart: { productId: quantity } with positive whole quantities only. */
function loadCart() {
  const saved = readStorage(CART_KEY, {});
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([, quantity]) => Number.isInteger(quantity) && quantity > 0));
}

/**
 * The cart: { [productId]: quantity }, saved in localStorage. Prices and
 * availability are not stored: services/checkoutService reads the cart
 * against the live catalogue.
 * - addItem(product, quantity = minimum): adds to the line
 * - addItems([{ productId, quantity }]): "Commander à nouveau"
 * - setQuantity(productId, quantity), removeItem(productId)
 * - removeItems(productIds): after an order, the lines that were ordered
 * - clear()
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    writeStorage(CART_KEY, items);
  }, [items]);

  // Another tab changed the cart: follow it.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === CART_KEY) setItems(loadCart());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addItem = useCallback((product, quantity = product.minQuantity ?? 1) => {
    setItems((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + quantity }));
  }, []);

  const addItems = useCallback((list) => {
    setItems((current) => {
      const next = { ...current };
      list.forEach(({ productId, quantity }) => {
        next[productId] = (next[productId] ?? 0) + quantity;
      });
      return next;
    });
  }, []);

  const setQuantity = useCallback((productId, quantity) => {
    setItems((current) => {
      if (!Number.isInteger(quantity) || quantity <= 0) {
        const { [productId]: removed, ...rest } = current;
        return rest;
      }
      return { ...current, [productId]: quantity };
    });
  }, []);

  const removeItems = useCallback((productIds) => {
    setItems((current) => Object.fromEntries(Object.entries(current).filter(([productId]) => !productIds.includes(productId))));
  }, []);

  const removeItem = useCallback((productId) => removeItems([productId]), [removeItems]);
  const clear = useCallback(() => setItems({}), []);

  const value = useMemo(
    () => ({
      items,
      addItem,
      addItems,
      setQuantity,
      removeItem,
      removeItems,
      clear,
      lineCount: Object.keys(items).length,
      quantityOf: (productId) => items[productId] ?? 0,
    }),
    [items, addItem, addItems, setQuantity, removeItem, removeItems, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>.');
  return context;
}
