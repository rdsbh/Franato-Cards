import { useState } from 'react';
import { ArrowDown, SlidersHorizontal } from 'lucide-react';
import { formatBRL, PrintProduct } from '../data/catalog';

interface HeroSpotlightProps {
  heroTitle: string;
  heroSubtitle: string;
  featuredProduct?: PrintProduct;
  onConfigureProduct: (product: PrintProduct) => void;
  onBrowseCatalog: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_print_studio_1795875205736.jpg';

export function HeroSpotlight({
  heroTitle,
  heroSubtitle,
  featuredProduct,
  onConfigureProduct,
  onBrowseCatalog,
}: HeroSpotlightProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="topo"
      className="relative w-full min-h-[380px] md:min-h-[440px] flex items-center overflow-hidden border-b border-white/8"
    >
      <div className="absolute inset-0 bg-[#15161B]">
        {!imgError && (
          <img
            src={HERO_IMAGE}
            alt="Materiais impressos Franato Cards Impressos"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center opacity-55"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#111215] via-[#111215]/88 to-[#111215]/40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#111215] via-transparent to-transparent"
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-14 md:py-16">
        <div className="max-w-xl">
          <div className="text-xs font-medium text-zinc-300 mb-3">
            Gráfica Online · Fechamento rápido no WhatsApp
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
            {heroTitle}
          </h1>

          <p className="mt-4 text-base text-zinc-300 leading-relaxed">{heroSubtitle}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {featuredProduct && (
              <button
                type="button"
                onClick={() => onConfigureProduct(featuredProduct)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#E50914] hover:bg-[#C80711] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>
                  Pedir {featuredProduct.categoryLabel} · {formatBRL(featuredProduct.basePrice)}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onBrowseCatalog}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/16 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>Ver Catálogo</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
