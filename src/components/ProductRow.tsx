import { ConfiguredOrderItem, PrintProduct } from '../data/catalog';
import { ProductCard } from './ProductCard';

interface ProductRowProps {
  title: string;
  products: PrintProduct[];
  whatsappNumber: string;
  onSelectProduct: (product: PrintProduct) => void;
  onQuickAdd: (item: ConfiguredOrderItem) => void;
}

export function ProductRow({
  title,
  products,
  whatsappNumber,
  onSelectProduct,
  onQuickAdd,
}: ProductRowProps) {
  if (products.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="font-display text-xl md:text-2xl font-bold text-white tracking-tight">
        {title}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            whatsappNumber={whatsappNumber}
            onOpenDetails={onSelectProduct}
            onQuickAdd={onQuickAdd}
          />
        ))}
      </div>
    </section>
  );
}
