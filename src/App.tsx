import { useEffect, useMemo, useState } from 'react';
import { Lock, Search, X } from 'lucide-react';
import {
  CategoryId,
  ConfiguredOrderItem,
  formatPhoneDisplay,
  PrintProduct,
} from './data/catalog';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_STORE_SETTINGS,
  StoreCategory,
  StoreProduct,
  StoreSettings,
  subscribeToCatalog,
} from './lib/catalogStore';
import { Header } from './components/Header';
import { HeroSpotlight } from './components/HeroSpotlight';
import { ProductCard } from './components/ProductCard';
import { ProductRow } from './components/ProductRow';
import { ProductConfiguratorModal } from './components/ProductConfiguratorModal';
import { CartView } from './components/CartView';
import { AdminPanel } from './components/AdminPanel';
import { LegalDocType, LegalModal } from './components/LegalModal';

const STORAGE_ORDER_KEY = 'franato_order_items_v1';

export default function App() {
  const [viewMode, setViewMode] = useState<'storefront' | 'cart' | 'admin'>(() =>
    window.location.hash === '#admin'
      ? 'admin'
      : window.location.hash === '#carrinho'
        ? 'cart'
        : 'storefront'
  );

  const [categories, setCategories] = useState<StoreCategory[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<StoreProduct[]>(DEFAULT_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [categoriesFromCloud, setCategoriesFromCloud] = useState(false);
  const [productsFromCloud, setProductsFromCloud] = useState(false);
  const [catalogError, setCatalogError] = useState('');

  const [activeCategory, setActiveCategory] = useState<CategoryId>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<PrintProduct | null>(null);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(() =>
    window.location.hash === '#privacidade'
      ? 'privacidade'
      : window.location.hash === '#termos'
        ? 'termos'
        : null
  );

  const [orderItems, setOrderItems] = useState<ConfiguredOrderItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDER_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setViewMode('admin');
        setLegalDoc(null);
      } else if (window.location.hash === '#carrinho') {
        setViewMode('cart');
        setLegalDoc(null);
      } else {
        setViewMode('storefront');
        if (window.location.hash === '#privacidade') setLegalDoc('privacidade');
        else if (window.location.hash === '#termos') setLegalDoc('termos');
        else setLegalDoc(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToCatalog({
      onCategories: (items, fromCloud) => {
        setCategories(items);
        setCategoriesFromCloud(fromCloud);
        setCatalogError('');
      },
      onProducts: (items, fromCloud) => {
        setProducts(items);
        setProductsFromCloud(fromCloud);
        setCatalogError('');
      },
      onSettings: (nextSettings) => {
        setSettings(nextSettings);
      },
      onError: (err) => {
        setCatalogError(err.message || 'Erro ao carregar catálogo da nuvem.');
      },
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDER_KEY, JSON.stringify(orderItems));
    } catch {
      // Ignore storage errors
    }
  }, [orderItems]);

  const inactiveCategoryIds = useMemo(
    () => new Set(categories.filter((c) => !c.active).map((c) => c.id)),
    [categories]
  );

  const visibleProducts = useMemo(
    () =>
      products.filter(
        (p) => p.active !== false && !inactiveCategoryIds.has(p.category)
      ),
    [products, inactiveCategoryIds]
  );

  const activeCategories = useMemo(() => {
    const base = categories.filter((c) => c.active);
    const knownIds = new Set(categories.map((c) => c.id));
    const extras: StoreCategory[] = [];

    visibleProducts.forEach((p) => {
      if (p.category && !knownIds.has(p.category)) {
        knownIds.add(p.category);
        extras.push({
          id: p.category,
          label: p.categoryLabel || p.category,
          order: base.length + extras.length,
          active: true,
        });
      }
    });

    return [...base, ...extras];
  }, [categories, visibleProducts]);

  const featuredProduct = useMemo(
    () => visibleProducts.find((p) => p.featuredInHero) ?? visibleProducts[0],
    [visibleProducts]
  );

  const isFilteredView = activeCategory !== 'todos' || searchQuery.trim().length > 0;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleProducts.filter((product) => {
      const matchesCat = activeCategory === 'todos' || product.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        product.title.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [visibleProducts, activeCategory, searchQuery]);

  const popularRow = useMemo(
    () => visibleProducts.filter((p) => p.popular).slice(0, 4),
    [visibleProducts]
  );

  const remainingProducts = useMemo(
    () => visibleProducts.filter((p) => !popularRow.some((pop) => pop.id === p.id)),
    [visibleProducts, popularRow]
  );

  const totalCartCount = useMemo(
    () => orderItems.reduce((sum, item) => sum + (item.cartQty ?? 1), 0),
    [orderItems]
  );

  const handleAddToOrder = (item: ConfiguredOrderItem) => {
    setOrderItems((prev) => [...prev, { ...item, cartQty: item.cartQty ?? 1 }]);
  };

  const handleUpdateCartItemQty = (uid: string, delta: number) => {
    setOrderItems((prev) =>
      prev.map((item) => {
        if (item.uid !== uid) return item;
        const nextQty = Math.max(1, (item.cartQty ?? 1) + delta);
        return { ...item, cartQty: nextQty };
      })
    );
  };

  const handleRemoveOrderItem = (uid: string) => {
    setOrderItems((prev) => prev.filter((item) => item.uid !== uid));
  };

  const handleClearOrder = () => {
    setOrderItems([]);
  };

  const openCart = () => {
    window.location.hash = 'carrinho';
    setViewMode('cart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToStore = () => {
    window.location.hash = '';
    setViewMode('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAdmin = () => {
    window.location.hash = 'admin';
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdmin = () => {
    window.location.hash = '';
    setViewMode('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('catalogo');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  if (viewMode === 'admin') {
    return (
      <AdminPanel
        categories={categories}
        products={products}
        settings={settings}
        categoriesFromCloud={categoriesFromCloud}
        productsFromCloud={productsFromCloud}
        onExitAdmin={exitAdmin}
      />
    );
  }

  if (viewMode === 'cart') {
    return (
      <CartView
        items={orderItems}
        whatsappNumber={settings.whatsappNumber}
        onBackToStore={backToStore}
        onUpdateItemQty={handleUpdateCartItemQty}
        onRemoveItem={handleRemoveOrderItem}
        onClearItems={handleClearOrder}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#111215] text-[#F4F4F6]">
      <Header
        storeName={settings.storeName}
        categories={activeCategories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        orderCount={totalCartCount}
        onOpenOrderDrawer={openCart}
      />

      <main className="flex-1">
        <HeroSpotlight
          heroTitle={settings.heroTitle}
          heroSubtitle={settings.heroSubtitle}
          featuredProduct={featuredProduct}
          onConfigureProduct={(product) => setSelectedProduct(product)}
          onBrowseCatalog={scrollToCatalog}
        />

        <section id="catalogo" className="max-w-7xl mx-auto px-6 py-10 space-y-10">
          {catalogError && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-4 py-3 text-xs text-amber-200">
              Não foi possível atualizar alguns dados da nuvem no momento. Exibindo o catálogo disponível.
            </div>
          )}

          {/* Clean Filter & Search Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0"
              role="tablist"
              aria-label="Filtrar por categoria"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'todos'}
                onClick={() => setActiveCategory('todos')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeCategory === 'todos'
                    ? 'bg-white text-[#111215] font-semibold'
                    : 'bg-[#1A1B22] text-zinc-300 hover:bg-[#23252F] hover:text-white'
                }`}
              >
                Todo o Catálogo
              </button>

              {activeCategories.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#111215] font-semibold'
                        : 'bg-[#1A1B22] text-zinc-300 hover:bg-[#23252F] hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar produto..."
                aria-label="Buscar produtos"
                className="w-full rounded-lg bg-[#1A1B22] border border-white/10 pl-10 pr-8 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {!isFilteredView ? (
            visibleProducts.length === 0 ? (
              <div className="py-16 text-center rounded-xl bg-[#18191F] border border-white/8">
                <p className="font-display text-base font-semibold text-white">
                  Nenhum produto visível na vitrine
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Verifique no Painel Admin se os produtos estão marcados como visíveis.
                </p>
              </div>
            ) : (
              <div className="space-y-12">
                <ProductRow
                  title="Mais Pedidos"
                  products={popularRow}
                  whatsappNumber={settings.whatsappNumber}
                  onSelectProduct={setSelectedProduct}
                  onQuickAdd={handleAddToOrder}
                />

                <ProductRow
                  title={popularRow.length > 0 ? 'Outros Materiais Impressos' : 'Catálogo'}
                  products={remainingProducts}
                  whatsappNumber={settings.whatsappNumber}
                  onSelectProduct={setSelectedProduct}
                  onQuickAdd={handleAddToOrder}
                />
              </div>
            )
          ) : (
            <div>
              {filteredProducts.length === 0 ? (
                <div className="py-16 text-center rounded-xl bg-[#18191F] border border-white/8">
                  <p className="font-display text-base font-semibold text-white">
                    Nenhum produto encontrado
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('todos');
                      setSearchQuery('');
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/18 text-sm font-medium text-white cursor-pointer"
                  >
                    Mostrar todos os materiais
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      whatsappNumber={settings.whatsappNumber}
                      onOpenDetails={setSelectedProduct}
                      onQuickAdd={handleAddToOrder}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-white/8 bg-[#0E0F12]">
        <div className="max-w-7xl mx-auto px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/logo-franato-cards-oficial_e9455cdc.png"
              alt={`Logotipo ${settings.storeName}`}
              className="w-7 h-7 rounded-full object-contain shrink-0"
            />
            <div>
              <span className="font-display text-sm font-bold text-white">
                {settings.storeName}
              </span>
              <span className="mx-2 text-zinc-600" aria-hidden="true">
                ·
              </span>
              <span>Pedidos direto no WhatsApp</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono tabular-nums text-zinc-300">
              {formatPhoneDisplay(settings.whatsappNumber)}
            </span>
            <a
              href="#privacidade"
              onClick={(e) => {
                e.preventDefault();
                window.location.hash = 'privacidade';
                setLegalDoc('privacidade');
              }}
              className="text-zinc-300 hover:text-white underline underline-offset-4 transition-colors"
            >
              Política de Privacidade
            </a>
            <a
              href="#termos"
              onClick={(e) => {
                e.preventDefault();
                window.location.hash = 'termos';
                setLegalDoc('termos');
              }}
              className="text-zinc-300 hover:text-white underline underline-offset-4 transition-colors"
            >
              Termos e Condições
            </a>
            <button
              type="button"
              onClick={openAdmin}
              className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Painel Admin</span>
            </button>
          </div>
        </div>
      </footer>

      <ProductConfiguratorModal
        product={selectedProduct}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => setSelectedProduct(null)}
        onAddToOrder={handleAddToOrder}
      />

      <LegalModal
        docType={legalDoc}
        storeName={settings.storeName}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => {
          setLegalDoc(null);
          if (window.location.hash === '#privacidade' || window.location.hash === '#termos') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }}
        onSwitchDoc={(nextDoc) => {
          window.location.hash = nextDoc;
          setLegalDoc(nextDoc);
        }}
      />
    </div>
  );
}
