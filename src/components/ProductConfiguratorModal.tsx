import { useEffect, useMemo, useState } from 'react';
import { Check, MessageCircle, Plus, X } from 'lucide-react';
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

interface ProductConfiguratorModalProps {
  product: PrintProduct | null;
  whatsappNumber: string;
  onClose: () => void;
  onAddToOrder: (item: ConfiguredOrderItem) => void;
}

export function ProductConfiguratorModal({
  product,
  whatsappNumber,
  onClose,
  onAddToOrder,
}: ProductConfiguratorModalProps) {
  const [formatId, setFormatId] = useState('');
  const [materialId, setMaterialId] = useState('');
  const [finishId, setFinishId] = useState('');
  const [qtyValue, setQtyValue] = useState<number>(0);
  const [hasArtwork, setHasArtwork] = useState(true);
  const [notes, setNotes] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    setFormatId(product.formats[0]?.id ?? '');
    setMaterialId(product.materials[0]?.id ?? '');
    setFinishId(product.finishes[0]?.id ?? '');
    setQtyValue(product.quantities[0]?.qty ?? 1);
    setHasArtwork(true);
    setNotes('');
    setJustAdded(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  const selectedFormat = useMemo(
    () => product?.formats.find((f) => f.id === formatId) ?? product?.formats[0],
    [product, formatId]
  );
  const selectedMaterial = useMemo(
    () => product?.materials.find((m) => m.id === materialId) ?? product?.materials[0],
    [product, materialId]
  );
  const selectedFinish = useMemo(
    () => product?.finishes.find((f) => f.id === finishId) ?? product?.finishes[0],
    [product, finishId]
  );
  const selectedQty = useMemo(
    () => product?.quantities.find((q) => q.qty === qtyValue) ?? product?.quantities[0],
    [product, qtyValue]
  );

  if (!product || !selectedFormat || !selectedMaterial || !selectedFinish || !selectedQty) {
    return null;
  }

  const totalPrice = calculateConfiguredPrice(
    product,
    selectedFormat,
    selectedMaterial,
    selectedFinish,
    selectedQty
  );
  const unitPrice = totalPrice / Math.max(1, selectedQty.qty);

  const artworkStatus = hasArtwork
    ? 'Pronta (PDF/CDR/AI)'
    : 'Preciso de criação da arte';

  const configuredPayload: Omit<ConfiguredOrderItem, 'uid'> = {
    productId: product.id,
    productTitle: product.title,
    categoryLabel: product.categoryLabel,
    formatLabel: selectedFormat.label,
    materialLabel: selectedMaterial.label,
    finishLabel: selectedFinish.label,
    quantityLabel: selectedQty.label,
    quantityCount: selectedQty.qty,
    artworkStatus,
    notes,
    unitPrice,
    totalPrice,
    imageUrl: product.imageUrl,
    vectorVariant: product.vectorVariant,
  };

  const whatsappMessage = buildSingleProductWhatsAppMessage(configuredPayload);
  const whatsappUrl = getWhatsAppUrl(whatsappNumber, whatsappMessage);

  const handleAdd = () => {
    onAddToOrder({
      ...configuredPayload,
      uid: `${product.id}-${Date.now()}`,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="configurator-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#16171C] border border-white/10 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr]">
          {/* Left Cover Summary */}
          <div className="bg-[#111216] p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/8">
            <div className="aspect-[3/4] w-44 md:w-full mx-auto rounded-xl overflow-hidden border border-white/10">
              <ProductCoverArtwork
                imageUrl={product.imageUrl}
                vectorVariant={product.vectorVariant}
                title={product.title}
              />
            </div>

            <div className="mt-5 text-xs text-zinc-400 space-y-1.5">
              <div className="text-zinc-300 font-medium">{product.categoryLabel}</div>
              <div>Produção estimada: {product.productionTime}</div>
              <div>Conferência de arquivo gratuita pelo WhatsApp.</div>
            </div>
          </div>

          {/* Right Friendly Form */}
          <div className="p-6 sm:p-8 space-y-5">
            <div className="pr-8">
              <h2
                id="configurator-title"
                className="font-display text-2xl font-bold text-white tracking-tight"
              >
                {product.title}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">{product.subtitle}</p>
            </div>

            {/* Formato */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">
                Tamanho / Formato
              </label>
              <div className="flex flex-wrap gap-2">
                {product.formats.map((opt) => {
                  const active = opt.id === selectedFormat.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormatId(opt.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E50914]/18 border-[#E50914] text-white'
                          : 'bg-[#1D1E25] border-white/10 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Material & Acabamento side by side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="select-material"
                  className="block text-xs font-semibold text-zinc-300 mb-2"
                >
                  Material / Papel
                </label>
                <select
                  id="select-material"
                  value={selectedMaterial.id}
                  onChange={(e) => setMaterialId(e.target.value)}
                  className="w-full rounded-lg bg-[#1D1E25] border border-white/12 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/40 cursor-pointer"
                >
                  {product.materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="select-finish"
                  className="block text-xs font-semibold text-zinc-300 mb-2"
                >
                  Acabamento
                </label>
                <select
                  id="select-finish"
                  value={selectedFinish.id}
                  onChange={(e) => setFinishId(e.target.value)}
                  className="w-full rounded-lg bg-[#1D1E25] border border-white/12 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white/40 cursor-pointer"
                >
                  {product.finishes.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quantidade */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">
                Quantidade
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {product.quantities.map((tier) => {
                  const active = tier.qty === selectedQty.qty;
                  const tierPrice = calculateConfiguredPrice(
                    product,
                    selectedFormat,
                    selectedMaterial,
                    selectedFinish,
                    tier
                  );
                  return (
                    <button
                      key={tier.qty}
                      type="button"
                      onClick={() => setQtyValue(tier.qty)}
                      className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E50914]/18 border-[#E50914] text-white'
                          : 'bg-[#1D1E25] border-white/10 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-semibold">{tier.label}</div>
                      <div className="font-mono tabular-nums text-xs text-zinc-300 mt-0.5">
                        {formatBRL(tierPrice)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Arte e Observação simples */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setHasArtwork((v) => !v)}
                className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer shrink-0"
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center border ${
                    hasArtwork
                      ? 'bg-[#25D366] border-[#25D366] text-[#042311]'
                      : 'border-white/30 bg-transparent'
                  }`}
                >
                  {hasArtwork && <Check className="w-3 h-3" aria-hidden="true" />}
                </span>
                <span>Já tenho a arte pronta</span>
              </button>

              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Alguma observação? (opcional)"
                aria-label="Observações opcionais"
                className="flex-1 rounded-lg bg-[#1D1E25] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/35"
              />
            </div>

            {/* Total e Botões */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-zinc-400">Valor estimado</div>
                <div className="font-mono tabular-nums text-2xl font-bold text-white">
                  {formatBRL(totalPrice)}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg bg-white/10 hover:bg-white/16 text-white text-sm font-medium whitespace-nowrap transition-colors cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
                      <span>Adicionado</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Adicionar</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppConversion()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-[#042311] text-sm font-bold whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Pedir no WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
