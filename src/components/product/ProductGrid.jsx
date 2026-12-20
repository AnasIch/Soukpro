import { Stagger, StaggerItem } from 'components/motion';
import { useAddToCart } from 'hooks/useAddToCart';
import { cn } from 'utils/cn';
import { ProductCard } from './ProductCard';

const columns = {
  // Next to the catalogue filter sidebar
  catalogue: 'sm:grid-cols-2 xl:grid-cols-3',
  // Full page width
  wide: 'sm:grid-cols-2 lg:grid-cols-4',
};

/**
 * Product cards that appear one after another. Change `animationKey`
 * (e.g. page + filters) to replay the entrance when the results change.
 */
export function ProductGrid({ products, layout = 'wide', trigger = 'view', animationKey, className }) {
  const addToCart = useAddToCart();
  return (
    <Stagger
      key={animationKey}
      as="ul"
      step={0.04}
      trigger={trigger}
      className={cn('grid grid-cols-1 gap-4 lg:gap-5', columns[layout], className)}
    >
      {products.map((product) => (
        <StaggerItem as="li" key={product.id} preset="fadeUpSmall">
          <ProductCard product={product} onAddToCart={addToCart} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}
