import { useState } from 'react';
import {
  ArrowLeft,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  buildCartWhatsAppMessage,
  ConfiguredOrderItem,
  formatBRL,
  getWhatsAppUrl,
} from '../data/catalog';
import { trackWhatsAppConversion } from '../lib/analytics';
import { ProductCoverArtwork } from './ProductCoverArtwork';

interface CartViewProps {
  items: ConfiguredOrderItem[];
  whatsappNumber: string;
  onBackToStore: () => void;
  onUpdateItemQty: (uid: string, delta: number) => void;
  onRemoveItem: (uid: string) => void;
  onClearItems: () => void;
}

const DEFAULT_SHIPPING_COST = 19.9;

const PROMO_COUPONS: Record<string, { type: 'percent' | 'fixed'; value: number; label: string }> = {
  FRANATO10: { type: 'percent', value: 0.1, label: '10% de desconto' },
  FRANATO5: { type: 'percent', value: 0.05, label: '5% de desconto' },
  BEMVINDO: { type: 'fixed', value: 15, label: 'R$ 15,00 de desconto' },
};

export function CartView({
  items,
  whatsappNumber,
  onBackToStore,
  onUpdateItemQty,
  onRemoveItem,
  onClearItems,
}: CartViewProps) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [shippingMode, setShippingMode] = useState<'entrega' | 'retirada'>('entrega');

  const totalItemsCount = items.reduce((sum, item) => sum + (item.cartQty ?? 1), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.totalPrice * (item.cartQty ?? 1),
    0
  );

  const shippingCost = items.length > 0 && shippingMode === 'entrega' ? DEFAULT_SHIPPING_COST : 0;

  let discountAmount = 0;
  if (appliedCoupon && PROMO_COUPONS[appliedCoupon]) {
    const rule = PROMO_COUPONS[appliedCoupon];
    discountAmount =
      rule.type === 'percent'
        ? Math.round(subtotal * rule.value * 100) / 100
        : Math.min(subtotal, rule.value);
  }

  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const rule = PROMO_COUPONS[code];
    if (rule) {
      setAppliedCoupon(code);
      setCouponFeedback({ type: 'success', text: `Cupom ${code} aplicado (${rule.label}).` });
    } else {
      setAppliedCoupon(null);
      setCouponFeedback({
        type: 'error',
        text: 'Cupom não encontrado. Consulte cupons ativos com nossa equipe no WhatsApp.',
      });
    }
  };

  const whatsappMessage = buildCartWhatsAppMessage(
    items,
    '',
    shippingMode === 'entrega' ? 'Envio / Frete' : 'Retirada na Gráfica',
    {
      shippingLabel: shippingMode === 'entrega' ? 'Frete' : 'Retirada na Gráfica',
      shippingCost,
      couponCode: appliedCoupon ?? undefined,
      discountAmount,
    }
  );
  const whatsappUrl = getWhatsAppUrl(whatsappNumber, whatsappMessage);
  const directContactUrl = getWhatsAppUrl(
    whatsappNumber,
    'Olá, equipe *Franato Cards Impressos*! Gostaria de tirar uma dúvida sobre meu pedido.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#111215] text-[#F4F4F6]">
      {/* Cart Header matching reference */}
      <header className="w-full bg-[#111215] border-b border-white/8">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBackToStore}
              aria-label="Voltar para a vitrine"
              className="p-1.5 -ml-1.5 rounded-lg text-zinc-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Meu Carrinho
            </h1>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearItems}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#EF4444] hover:text-[#F87171] transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Cart Body */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-6 py-7 space-y-6">
        {items.length === 0 ? (
          <div className="rounded-xl bg-[#16171C] border border-white/10 p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-white/8 mx-auto flex items-center justify-center text-zinc-400">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-white">
                Seu carrinho está vazio
              </h2>
              <p className="text-sm text-zinc-400">
                Escolha seus impressos na vitrine para adicioná-los ao pedido.
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-white hover:bg-zinc-200 text-[#111215] text-sm font-semibold cursor-pointer transition-colors"
            >
              Explorar Materiais
            </button>
          </div>
        ) : (
          <>
            {/* Cart Item Cards */}
            <div className="space-y-3.5">
              {items.map((item) => {
                const mult = item.cartQty ?? 1;
                const lineTotal = item.totalPrice * mult;
                return (
                  <article
                    key={item.uid}
                    className="rounded-xl bg-[#16171C] border border-white/10 p-4 flex items-start gap-4"
                  >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#22242C] border border-white/8 shrink-0">
                      <ProductCoverArtwork
                        imageUrl={item.imageUrl}
                        vectorVariant={item.vectorVariant}
                        title={item.productTitle}
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-bold text-white leading-snug">
                          {item.productTitle}
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {item.quantityLabel} · {item.formatLabel} · {item.finishLabel}
                        </p>
                        <div className="font-display font-mono tabular-nums text-base sm:text-lg font-extrabold text-white mt-1.5">
                          {formatBRL(lineTotal)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        {/* [-] 1 [+] Stepper matching reference */}
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onUpdateItemQty(item.uid, -1)}
                            disabled={mult <= 1}
                            aria-label={`Diminuir quantidade de ${item.productTitle}`}
                            className="w-8 h-8 rounded-lg bg-[#22242B] hover:bg-[#2C2E37] border border-white/10 flex items-center justify-center text-zinc-200 disabled:opacity-40 cursor-pointer transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>

                          <span className="font-mono tabular-nums text-sm font-semibold text-white min-w-[1.5rem] text-center">
                            {mult}
                          </span>

                          <button
                            type="button"
                            onClick={() => onUpdateItemQty(item.uid, 1)}
                            aria-label={`Aumentar quantidade de ${item.productTitle}`}
                            className="w-8 h-8 rounded-lg bg-[#22242B] hover:bg-[#2C2E37] border border-white/10 flex items-center justify-center text-zinc-200 cursor-pointer transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.uid)}
                          aria-label={`Remover ${item.productTitle}`}
                          className="p-2 rounded-lg text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Coupon Block matching reference */}
            <form onSubmit={handleApplyCoupon} className="space-y-2.5">
              <label
                htmlFor="cart-coupon-input"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-zinc-300"
              >
                <Tag className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                <span>Tem um cupom de desconto?</span>
              </label>

              <div className="flex items-center gap-2.5">
                <input
                  id="cart-coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Digite o código"
                  className="flex-1 rounded-lg bg-[#16171C] border border-white/12 px-4 py-2.5 font-mono text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/35"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#1E2027] hover:bg-[#282B34] border border-white/12 text-sm font-semibold text-zinc-200 transition-colors cursor-pointer shrink-0"
                >
                  Aplicar
                </button>
              </div>

              {couponFeedback && (
                <p
                  className={`text-xs ${
                    couponFeedback.type === 'success' ? 'text-[#4AE382]' : 'text-zinc-400'
                  }`}
                >
                  {couponFeedback.text}
                </p>
              )}
            </form>

            {/* Summary Card matching reference */}
            <section className="rounded-xl bg-[#16171C] border border-white/10 p-5 sm:p-6 space-y-4">
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-zinc-300">
                  <span>
                    Subtotal ({totalItemsCount} {totalItemsCount === 1 ? 'item' : 'itens'})
                  </span>
                  <span className="font-mono tabular-nums font-medium text-white">
                    {formatBRL(subtotal)}
                  </span>
                </div>

                {discountAmount > 0 && appliedCoupon && (
                  <div className="flex items-center justify-between text-[#4AE382]">
                    <span>Cupom ({appliedCoupon})</span>
                    <span className="font-mono tabular-nums font-medium">
                      -{formatBRL(discountAmount)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-zinc-300">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                    <span>Frete</span>
                    <button
                      type="button"
                      onClick={() =>
                        setShippingMode((m) => (m === 'entrega' ? 'retirada' : 'entrega'))
                      }
                      className="text-xs text-zinc-400 hover:text-white underline underline-offset-2 cursor-pointer"
                    >
                      ({shippingMode === 'entrega' ? 'trocar p/ retirada grátis' : 'retirada na loja'})
                    </button>
                  </div>
                  <span className="font-mono tabular-nums font-medium text-white">
                    {shippingCost > 0 ? formatBRL(shippingCost) : 'Grátis'}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                <span className="font-display text-base font-bold text-white">Total</span>
                <span className="font-display font-mono tabular-nums text-2xl font-extrabold text-white">
                  {formatBRL(total)}
                </span>
              </div>

              <div className="space-y-3 pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppConversion()}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-lg bg-white hover:bg-zinc-200 text-[#111215] text-sm font-bold whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Finalizar Pedido no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={onBackToStore}
                  className="w-full py-2 text-center text-sm font-semibold text-white hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  Continuar Comprando
                </button>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Light Trust Footer Strip matching reference */}
      <footer className="w-full bg-[#F8F9FA] text-[#111215] border-t border-zinc-200 py-8 px-6 text-center space-y-2.5">
        <div className="inline-flex items-center justify-center gap-2 font-display text-base font-bold text-[#111215]">
          <Truck className="w-5 h-5 text-zinc-700" aria-hidden="true" />
          <span>Entregamos para todo o Brasil</span>
        </div>

        <div>
          <a
            href={directContactUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppConversion()}
            className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm text-zinc-600 hover:text-[#111215] transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Entre em contato pelo WhatsApp para fazer seu pedido!</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
