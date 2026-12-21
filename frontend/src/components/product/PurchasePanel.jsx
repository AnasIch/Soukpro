import { useState } from 'react';
import { Button, CartIcon } from 'components/ui';
import { useAddToCart } from 'hooks/useAddToCart';
import { cn } from 'utils/cn';
import { formatPrice, formatQuantity, getPriceTiers, unitPriceFor } from 'utils/format';
import { QuantityStepper } from './QuantityStepper';
import { StockStatus } from './StockStatus';

/** Price, volume tiers, quantity and add to cart, for the product page. */
export function PurchasePanel({ product }) {
  const [quantity, setQuantity] = useState(product.minQuantity);
  const addToCart = useAddToCart();
  const unavailable = product.stock === 'out';
  const tiers = getPriceTiers(product);
  const unitPrice = unitPriceFor(product, quantity);
  const activeTier = tiers.reduce((current, tier) => (quantity >= tier.from ? tier.from : current), tiers[0].from);

  return (
    <div className="rounded-card border border-line bg-surface-raised p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-h1 tabular-nums text-content">{formatPrice(unitPrice)}</span>
          <span className="text-small text-content-muted">HT / {product.unit}</span>
        </p>
        <StockStatus stock={product.stock} className="mt-2 shrink-0" />
      </div>

      <table className="mt-5 w-full text-small">
        <caption className="mb-2 text-start text-label text-content">Prix dégressifs</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Quantité</th>
            <th scope="col">Prix unitaire</th>
          </tr>
        </thead>
        <tbody>
          {tiers.map((tier) => {
            const active = tier.from === activeTier;
            return (
              <tr key={tier.from} className={cn('border-t border-line', active && 'bg-primary-50')}>
                <th scope="row" className={cn('py-2 ps-3 text-start font-normal', active ? 'text-primary-800' : 'text-content-secondary')}>
                  Dès {formatQuantity(product, tier.from)}
                </th>
                <td className={cn('py-2 pe-3 text-end font-semibold tabular-nums', active ? 'text-primary-800' : 'text-content')}>
                  {formatPrice(tier.price)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <QuantityStepper
        className="mt-5"
        value={quantity}
        min={product.minQuantity}
        onChange={setQuantity}
        unit={`Minimum ${formatQuantity(product, product.minQuantity)}`}
      />

      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <span className="text-small text-content-secondary">Sous-total HT</span>
        <span className="text-h3 font-bold tabular-nums text-content">{formatPrice(unitPrice * quantity)}</span>
      </div>

      <Button
        size="lg"
        fullWidth
        className="mt-4"
        disabled={unavailable}
        onClick={() => addToCart(product, quantity)}
        leftIcon={unavailable ? undefined : <CartIcon className="h-5 w-5" />}
      >
        {unavailable ? 'Produit en rupture de stock' : 'Ajouter au panier'}
      </Button>
    </div>
  );
}
