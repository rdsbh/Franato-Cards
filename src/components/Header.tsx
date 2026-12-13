import { ShoppingBag } from 'lucide-react';
import { CategoryId } from '../data/catalog';
import { StoreCategory } from '../lib/catalogStore';

interface HeaderProps {
  storeName: string;
  categories: StoreCategory[];
  activeCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  orderCount: number;
  onOpenOrderDrawer: () => void;
}

export function Header({
  storeName,
  categories,
  activeCategory,
  onSelectCategory,
  orderCount,
  onOpenOrderDrawer,
}: HeaderProps) {
  const navItems: { id: CategoryId; label: string }[] = [
    { id: 'todos', label: 'Início' },
    ...categories.slice(0, 4).map((c) => ({
      id: c.id,
      label: c.label.split(' ')[0] === 'Cartões' ? 'Cartões' : c.label.split(' & ')[0],
    })),
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#111215]/90 backdrop-blur-md border-b border-white/8">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#topo"
          onClick={(e) => {
            e.preventDefault();
            onSelectCategory('todos');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-3 font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <img
            src="/assets/aistudio/logo-franato-cards-oficial_e9455cdc.png"
            alt={`Logotipo ${storeName}`}
            className="w-9 h-9 rounded-full object-contain shrink-0"
          />
          <span>{storeName}</span>
        </a>

        <nav
          aria-label="Categorias principais"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeCategory === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectCategory(item.id);
                  const el = document.getElementById('catalogo');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#E50914]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenOrderDrawer}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/16 border border-white/10 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#FF5A63]" aria-hidden="true" />
            <span>Meu Carrinho</span>
            {orderCount > 0 && (
              <span className="tabular-nums font-mono text-xs bg-[#E50914] text-white px-1.5 py-0.5 rounded-md">
                {orderCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
