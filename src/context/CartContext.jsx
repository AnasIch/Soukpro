import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

/**
 * In-memory cart (no backend yet): { [productId]: quantity }.
 * addItem adds the product's minimum order quantity by default.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState({});

  const addItem = useCallback((product, quantity = product.minQuantity ?? 1) => {
    setItems((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + quantity }));
  }, []);

  const value = useMemo(
    () => ({
      items,
      addItem,
      lineCount: Object.keys(items).length,
      quantityOf: (productId) => items[productId] ?? 0,
    }),
    [items, addItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>.');
  return context;
}
