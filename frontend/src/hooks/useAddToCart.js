import { useCallback } from 'react';
import { useCart } from 'context/CartContext';
import { useToast } from 'context/ToastContext';
import { formatQuantity } from 'utils/format';

/** Adds a product to the cart (minimum order by default) and confirms with a toast. */
export function useAddToCart() {
  const { addItem } = useCart();
  const toast = useToast();

  return useCallback(
    (product, quantity = product.minQuantity) => {
      addItem(product, quantity);
      toast.success('Ajouté au panier', {
        description: `${formatQuantity(product, quantity)} · ${product.name}`,
      });
    },
    [addItem, toast]
  );
}
