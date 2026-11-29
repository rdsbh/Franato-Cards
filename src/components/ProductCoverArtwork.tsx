import { useState } from 'react';
import { Layers } from 'lucide-react';
import { VectorCoverVariant } from '../data/catalog';

interface ProductCoverArtworkProps {
  imageUrl?: string;
  vectorVariant?: VectorCoverVariant;
  title: string;
  className?: string;
}

export function ProductCoverArtwork({
  imageUrl,
  vectorVariant,
  title,
  className = '',
}: ProductCoverArtworkProps) {
  const [hasError, setHasError] = useState(false);

  if (imageUrl && !hasError) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return <VectorPrintCover variant={vectorVariant} title={title} className={className} />;
}

function VectorPrintCover({
  variant,
  title,
  className = '',
}: {
  variant?: VectorCoverVariant;
  title: string;
  className?: string;
}) {
  if (variant === 'black-foil') {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#19181A] via-[#0E0E11] to-[#1D1712] relative overflow-hidden flex items-center justify-center p-6 ${className}`}
        aria-label={title}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 70% 25%, rgba(212,175,55,0.35), transparent 60%)',
          }}
        />
        <div className="relative w-4/5 aspect-[1.75/1] bg-[#101013] border border-[#D4AF37]/45 rounded-sm shadow-2xl -rotate-6 flex flex-col justify-between p-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] tracking-[0.22em] text-[#D4AF37] font-mono uppercase">
              300G · FOIL OURO
            </span>
            <span className="w-3 h-3 border border-[#D4AF37]/60 rotate-45" />
          </div>
          <div>
            <div className="font-display text-sm font-bold tracking-wider text-[#E8C96D]">
              BLACK EDITION
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">Hot Stamping Metálico</div>
          </div>
        </div>
        <div className="absolute w-3/4 aspect-[1.75/1] bg-[#16161A] border border-white/10 rounded-sm translate-x-5 translate-y-10 rotate-3 opacity-80 pointer-events-none" />
      </div>
    );
  }

  if (variant === 'perf-window') {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#141A22] via-[#0E1117] to-[#17181E] relative overflow-hidden flex items-center justify-center p-6 ${className}`}
        aria-label={title}
      >
        <div
          className="absolute inset-4 border border-white/15 rounded-sm"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.18) 1.5px, transparent 1.5px)',
            backgroundSize: '10px 10px',
          }}
        />
        <div className="relative z-10 bg-[#0B0B0E]/85 border border-white/15 px-5 py-4 rounded-sm text-center backdrop-blur-sm">
          <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-300 uppercase">
            Micro-Perfuração 50/50
          </span>
          <div className="font-display text-lg font-bold text-white mt-1">
            Vitrine &amp; Frota
          </div>
          <div className="text-xs text-zinc-400 mt-1">Visão externa nítida</div>
        </div>
      </div>
    );
  }

  if (variant === 'wind-banner') {
    return (
      <div
        className={`w-full h-full bg-gradient-to-b from-[#1B1316] via-[#121216] to-[#0D0D10] relative overflow-hidden flex items-center justify-center p-6 ${className}`}
        aria-label={title}
      >
        <svg
          viewBox="0 0 180 240"
          className="w-40 h-56 drop-shadow-2xl"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M42 218 L42 28 C42 18 52 14 70 18 C118 28 138 66 138 118 C138 158 116 178 72 184 L42 188"
            fill="#E50914"
            fillOpacity="0.92"
          />
          <path
            d="M42 218 L42 28 C42 18 52 14 70 18 C92 23 108 38 118 62 L42 140 Z"
            fill="#FFFFFF"
            fillOpacity="0.12"
          />
          <line x1="40" y1="20" x2="40" y2="222" stroke="#D4D4D8" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="40" cy="222" rx="22" ry="6" fill="#27272A" stroke="#52525B" strokeWidth="1.5" />
          <text x="60" y="96" fill="#FFFFFF" fontSize="13" fontWeight="800" fontFamily="Outfit, sans-serif">
            ABERTO
          </text>
          <text x="60" y="114" fill="#FEE2E2" fontSize="9" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            DUPLA FACE
          </text>
        </svg>
      </div>
    );
  }

  if (variant === 'menu-fold') {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#1A1817] via-[#121215] to-[#0D0E12] relative overflow-hidden flex items-center justify-center p-6 ${className}`}
        aria-label={title}
      >
        <div className="relative flex items-stretch w-4/5 h-44 shadow-2xl">
          <div className="flex-1 bg-[#222228] border border-white/10 p-3 flex flex-col justify-between -skew-y-3">
            <span className="font-mono text-[9px] text-zinc-400">PAINEL 01</span>
            <div className="space-y-1.5">
              <div className="h-2 w-4/5 bg-white/25 rounded-xs" />
              <div className="h-1.5 w-3/5 bg-white/15 rounded-xs" />
            </div>
          </div>
          <div className="flex-1 bg-[#2A2A32] border-y border-white/15 p-3 flex flex-col justify-between skew-y-3">
            <span className="font-mono text-[9px] text-[#E50914]">CAPA</span>
            <div>
              <div className="font-display text-xs font-bold text-white">FOLDER</div>
              <div className="text-[10px] text-zinc-300">2 Dobras</div>
            </div>
          </div>
          <div className="flex-1 bg-[#1D1D22] border border-white/10 p-3 flex flex-col justify-between -skew-y-3">
            <span className="font-mono text-[9px] text-zinc-400">VERSO</span>
            <div className="space-y-1.5">
              <div className="h-1.5 w-full bg-white/15 rounded-xs" />
              <div className="h-1.5 w-2/3 bg-white/15 rounded-xs" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'kraft-tag') {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#1C1713] via-[#141210] to-[#0D0D0F] relative overflow-hidden flex items-center justify-center p-6 ${className}`}
        aria-label={title}
      >
        <div className="relative w-32 h-48 bg-[#C8A27A] text-[#1E1712] rounded-sm shadow-2xl rotate-3 p-4 flex flex-col justify-between">
          <div className="flex justify-center">
            <span className="w-3.5 h-3.5 rounded-full bg-[#141210] border-2 border-[#9B7852]" />
          </div>
          <div className="text-center border-y border-[#1E1712]/25 py-3">
            <div className="font-display text-sm font-extrabold tracking-tight">KRAFT 280G</div>
            <div className="text-[10px] font-medium mt-0.5">Tag Personalizada</div>
          </div>
          <div className="font-mono text-[9px] text-center opacity-75">5 × 9 CM · CORTE RETO</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br from-[#1B1B22] to-[#111116] flex flex-col items-center justify-center p-6 text-center ${className}`}
      aria-label={title}
    >
      <Layers className="w-8 h-8 text-zinc-400 mb-3" aria-hidden="true" />
      <span className="font-display text-sm font-semibold text-zinc-200">{title}</span>
    </div>
  );
}
