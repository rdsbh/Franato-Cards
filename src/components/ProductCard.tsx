import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Eye, MessageCircle, ShoppingCart } from 'lucide-react';
import {
  buildSingleProductWhatsAppMessage,
  calculateConfiguredPrice,
  ConfiguredOrderItem,
  formatBRL,
  getWhatsAppUrl,
  PrintProduct,
} from '../data/catalog';
import { trackWhatsAppConversion } from '../lib/analytics';
import { ProductCoverArtwork } from './ProductCoverArtwork';

interface ProductCardProps {
  product: PrintProduct;
  whatsappNumber: string;
  onOpenDetails: (product: PrintProduct) => void;
  onQuickAdd: (item: ConfiguredOrderItem) => void;
}

const FALLBACK_OPTION = { id: 'padrao', label: 'Padrão', priceMultiplier: 1 };
const FALLBACK_QTY = { qty: 1, label: '1 unidade', multiplier: 1 };

export function ProductCard({
  product,
  whatsappNumber,
  onOpenDetails,
  onQuickAdd,
}: ProductCardProps) {
  const [formatId, setFormatId] = useState(product.formats[0]?.id ?? '');
  const [finishId, setFinishId] = useState(product.finishes[0]?.id ?? '');
  const [qtyValue, setQtyValue] = useState<number>(product.quantities[0]?.qty ?? 1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!product.formats.some((f) => f.id === formatId)) {
      setFormatId(product.formats[0]?.id ?? '');
    }
    if (!product.finishes.some((f) => f.id === finishId)) {
      setFinishId(product.finishes[0]?.id ?? '');
    }
    if (!product.quantities.some((q) => q.qty === qtyValue)) {
      setQtyValue(product.quantities[0]?.qty ?? 1);
    }
  }, [product, formatId, finishId, qtyValue]);

  const selectedFormat = useMemo(
    () => product.formats.find((f) => f.id === formatId) ?? product.formats[0] ?? FALLBACK_OPTION,
    [product, formatId]
  );
  const selectedMaterial = product.materials[0] ?? FALLBACK_OPTION;
  const selectedFinish = useMemo(
    () => product.finishes.find((f) => f.id === finishId) ?? product.finishes[0] ?? FALLBACK_OPTION,
    [product, finishId]
  );
  const selectedQty = useMemo(
    () => product.quantities.find((q) => q.qty === qtyValue) ?? product.quantities[0] ?? FALLBACK_QTY,
    [product, qtyValue]
  );

  const totalPrice = calculateConfiguredPrice(
    product,
    selectedFormat,
    selectedMaterial,
    selectedFinish,
    selectedQty
  );
  const unitPrice = totalPrice / Math.max(1, selectedQty.qty);

  const buildPayload = (): Omit<ConfiguredOrderItem, 'uid'> => ({
    productId: product.id,
    productTitle: product.title,
    categoryLabel: product.categoryLabel,
    formatLabel: selectedFormat.label,
    materialLabel: selectedMaterial.label,
    finishLabel: selectedFinish.label,
    quantityLabel: selectedQty.label,
    quantityCount: selectedQty.qty,
    artworkStatus: 'Pronta (PDF/CDR/AI)',
    notes: '',
    unitPrice,
    totalPrice,
    imageUrl: product.imageUrl,
    vectorVariant: product.vectorVariant,
  });

  const handleAddClick = () => {
    onQuickAdd({
      ...buildPayload(),
      uid: `${product.id}-${Date.now()}`,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const directWhatsAppUrl = getWhatsAppUrl(
    whatsappNumber,
    buildSingleProductWhatsAppMessage(buildPayload())
  );

  return (
    <article className="flex flex-col rounded-xl overflow-hidden bg-[#18191E] border border-white/10 transition-colors duration-150 hover:border-white/22">
      {/* Top Product Cover Image */}
      <button
        type="button"
        onClick={() => onOpenDetails(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#22242C] block cursor-pointer group focus-visible:outline-2 focus-visible:outline-white"
        aria-label={`Ver detalhes de ${product.title}`}
      >
        <ProductCoverArtwork
          imageUrl={product.imageUrl}
          vectorVariant={product.vectorVariant}
          title={product.title}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </button>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <h3 className="font-display text-base font-bold text-white leading-snug">
            {product.title}
          </h3>

          <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
            {product.subtitle}
          </p>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => onOpenDetails(product)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/8 hover:bg-white/15 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ver mais</span>
            </button>

            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppConversion()}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#25D366] hover:text-[#4AE382] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Clean Unboxed Specs */}
          <div className="pt-1 text-xs text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{selectedMaterial.label}</span>
            <span aria-hidden="true">·</span>
            <span>{product.productionTime}</span>
          </div>
        </div>

        {/* Inline Selectors + Price + Primary White CTA */}
        <div className="space-y-3 pt-2 border-t border-white/8">
          {/* Formato & Acabamento Compact Selectors */}
          <div className="grid grid-cols-1 gap-2">
            <div className="relative">
              <select
                aria-label={`Formato de ${product.title}`}
                value={selectedFormat.id}
                onChange={(e) => setFormatId(e.target.value)}
                className="w-full appearance-none rounded-lg bg-[#22242B] border border-white/12 pl-3 pr-8 py-2 text-xs font-medium text-zinc-100 focus:outline-none focus:border-white/35 cursor-pointer truncate"
              >
                {product.formats.map((f) => (
                  <option key={f.id} value={f.id}>
                    Formato: {f.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>

            <div className="relative">
              <select
                aria-label={`Acabamento de ${product.title}`}
                value={selectedFinish.id}
                onChange={(e) => setFinishId(e.target.value)}
                className="w-full appearance-none rounded-lg bg-[#22242B] border border-white/12 pl-3 pr-8 py-2 text-xs font-medium text-zinc-100 focus:outline-none focus:border-white/35 cursor-pointer truncate"
              >
                {product.finishes.map((fin) => (
                  <option key={fin.id} value={fin.id}>
                    Acabamento: {fin.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>

            {/* Quantidade + Preço Dropdown matching reference model */}
            <div className="relative">
              <select
                aria-label={`Quantidade de ${product.title}`}
                value={selectedQty.qty}
                onChange={(e) => setQtyValue(Number(e.target.value))}
                className="w-full appearance-none rounded-lg bg-[#22242B] border border-white/16 pl-3 pr-8 py-2 font-mono tabular-nums text-xs font-semibold text-white focus:outline-none focus:border-white/40 cursor-pointer"
              >
                {product.quantities.map((q) => {
                  const p = calculateConfiguredPrice(
                    product,
                    selectedFormat,
                    selectedMaterial,
                    selectedFinish,
                    q
                  );
                  return (
                    <option key={q.qty} value={q.qty}>
                      {q.qty} un. - {formatBRL(p)}
                    </option>
                  );
                })}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-zinc-300 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Big Bold Price + Quantity Caption */}
          <div className="pt-1">
            <div className="font-display font-mono tabular-nums text-xl font-extrabold text-white tracking-tight">
              {formatBRL(totalPrice)}
            </div>
            <div className="text-xs text-zinc-400 mt-0.5">{selectedQty.label}</div>
          </div>

          {/* Signature Crisp White Action Button */}
          <button
            type="button"
            onClick={handleAddClick}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
              justAdded
                ? 'bg-[#25D366] text-[#042311]'
                : 'bg-white hover:bg-zinc-200 text-[#111215]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Adicionado ao carrinho</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Adicionar ao carrinho</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
