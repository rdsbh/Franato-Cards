import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CloudUpload,
  DollarSign,
  Eye,
  EyeOff,
  FolderOpen,
  LogIn,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  formatBRL,
  formatPhoneDisplay,
  normalizeWhatsAppDigits,
  ProductOption,
  QuantityTier,
  VectorCoverVariant,
} from '../data/catalog';
import {
  checkIsUserAdmin,
  deleteCategoryFromFirestore,
  deleteProductFromFirestore,
  saveCategoryToFirestore,
  saveProductToFirestore,
  saveStoreSettingsToFirestore,
  seedInitialCatalogToFirestore,
  slugifyId,
  StoreCategory,
  StoreProduct,
  StoreSettings,
  syncPanfletoIfLegacyToFirestore,
} from '../lib/catalogStore';
import { auth, BOOTSTRAP_ADMIN_EMAIL, googleProvider } from '../lib/firebase';
import { ProductCoverArtwork } from './ProductCoverArtwork';

interface AdminPanelProps {
  categories: StoreCategory[];
  products: StoreProduct[];
  settings: StoreSettings;
  categoriesFromCloud: boolean;
  productsFromCloud: boolean;
  onExitAdmin: () => void;
}

type AdminTab = 'produtos' | 'categorias' | 'configuracoes';

const PRESET_STUDIO_IMAGES = [
  { label: 'Cartão de Visita (Estúdio)', url: '/src/assets/images/cover_cartao_visita_1795875206274.jpg' },
  { label: 'Adesivos Vinil (Estúdio)', url: '/src/assets/images/cover_adesivo_vinil_1795875207109.jpg' },
  { label: 'Banner Lona (Estúdio)', url: '/src/assets/images/cover_banner_lona_1795875206534.jpg' },
  { label: 'Panfletos & Folders (Estúdio)', url: '/src/assets/images/cover_panfleto_folder_1795875206822.jpg' },
  { label: 'Rótulos & Embalagens (Estúdio)', url: '/src/assets/images/cover_rotulo_embalagem_1795875207747.jpg' },
  { label: 'Banner Hero Geral', url: '/src/assets/images/hero_print_studio_1795875205736.jpg' },
];

const VECTOR_VARIANTS: { value: VectorCoverVariant; label: string }[] = [
  { value: 'black-foil', label: 'Cartão Black Foil' },
  { value: 'perf-window', label: 'Adesivo Perfurado Vitrine' },
  { value: 'wind-banner', label: 'Wind Banner Bandeira' },
  { value: 'menu-fold', label: 'Folder / Cardápio Dobrado' },
  { value: 'kraft-tag', label: 'Tag Kraft Personalizada' },
];

export function AdminPanel({
  categories,
  products,
  settings,
  categoriesFromCloud,
  productsFromCloud,
  onExitAdmin,
}: AdminPanelProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('produtos');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<StoreProduct | null>(null);
  const [quickPricingProduct, setQuickPricingProduct] = useState<StoreProduct | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);

  // Category state
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryDraft, setEditingCategoryDraft] = useState<StoreCategory | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);

  // Store settings state
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);

  // Feedback state
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminCheck = await checkIsUserAdmin(nextUser.uid, nextUser.email);
        setIsAdmin(adminCheck);
        if (adminCheck) {
          const synced = await syncPanfletoIfLegacyToFirestore();
          if (synced) {
            showToast('Valores atualizados do Panfleto sincronizados na nuvem.');
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2800);
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Não foi possível concluir o login com Google.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const ensureCloudSeeded = async () => {
    if (!categoriesFromCloud || !productsFromCloud) {
      await seedInitialCatalogToFirestore();
    }
  };

  const handleManualSeed = async () => {
    setIsSaving(true);
    try {
      await seedInitialCatalogToFirestore();
      showToast('Catálogo inicial publicado na nuvem com sucesso.');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const handleStartNewProduct = () => {
    const firstCat = categories[0] ?? { id: 'cartoes', label: 'Cartões de Visita' };
    setIsCreatingNew(true);
    setEditingProduct({
      id: `produto-${Date.now()}`,
      title: '',
      subtitle: '',
      category: firstCat.id,
      categoryLabel: firstCat.label,
      productionTime: '2 a 3 dias úteis',
      basePrice: 89.9,
      imageUrl: PRESET_STUDIO_IMAGES[0].url,
      featuredInHero: false,
      popular: false,
      active: true,
      order: products.length,
      formats: [{ id: 'padrao', label: '9 × 5 cm (Padrão)', detail: 'Corte reto', priceMultiplier: 1 }],
      materials: [{ id: 'couche-300', label: 'Couchê 300g', detail: 'Alta rigidez', priceMultiplier: 1 }],
      finishes: [{ id: 'padrao', label: 'Impressão Colorida (4×4)', detail: 'Frente e verso', priceMultiplier: 1 }],
      quantities: [
        { qty: 100, label: '100 unidades', multiplier: 1 },
        { qty: 250, label: '250 unidades', multiplier: 1.6 },
        { qty: 500, label: '500 unidades', multiplier: 2.3 },
      ],
    });
  };

  const handleSaveProduct = async (updated: StoreProduct) => {
    setIsSaving(true);
    try {
      await ensureCloudSeeded();
      const matchedCat = categories.find((c) => c.id === updated.category);
      const finalId = isCreatingNew
        ? slugifyId(updated.title, `prod-${Date.now()}`)
        : updated.id;
      await saveProductToFirestore({
        ...updated,
        id: finalId,
        categoryLabel: matchedCat?.label ?? updated.categoryLabel,
      });
      setEditingProduct(null);
      setIsCreatingNew(false);
      showToast('Produto salvo e atualizado na vitrine.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setIsSaving(true);
    try {
      await ensureCloudSeeded();
      await deleteProductFromFirestore(productId);
      setConfirmDeleteProdId(null);
      showToast('Produto removido da vitrine.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleProductFlag = async (
    product: StoreProduct,
    field: 'active' | 'popular' | 'featuredInHero'
  ) => {
    setIsSaving(true);
    try {
      await ensureCloudSeeded();
      await saveProductToFirestore({
        ...product,
        [field]: !product[field],
      });
      showToast('Alteração salva.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryLabel.trim()) return;
    setIsSaving(true);
    try {
      await ensureCloudSeeded();
      const id = slugifyId(newCategoryLabel, `cat-${Date.now()}`);
      await saveCategoryToFirestore({
        id,
        label: newCategoryLabel.trim(),
        order: categories.length,
        active: true,
      });
      setNewCategoryLabel('');
      showToast('Categoria criada.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveCategoryEdit = async () => {
    if (!editingCategoryDraft) return;
    setIsSaving(true);
    try {
      await ensureCloudSeeded();
      await saveCategoryToFirestore(editingCategoryDraft);
      setEditingCategoryId(null);
      setEditingCategoryDraft(null);
      showToast('Categoria atualizada.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    setIsSaving(true);
    try {
      await ensureCloudSeeded();
      await deleteCategoryFromFirestore(catId);
      setConfirmDeleteCatId(null);
      showToast('Categoria removida.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await ensureCloudSeeded();
      await saveStoreSettingsToFirestore({
        ...settingsDraft,
        whatsappNumber: normalizeWhatsAppDigits(settingsDraft.whatsappNumber),
      });
      showToast('Configurações da loja salvas na nuvem.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111215] text-[#F4F4F6] flex flex-col">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-[#14151A]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-medium text-zinc-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ver Vitrine</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-sm truncate">
              <span className="text-zinc-500">/</span>
              <span className="font-display font-bold text-white truncate">
                Painel Administrador
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {toastMessage && (
              <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-[#25D366] bg-[#25D366]/10 px-3 py-1.5 rounded-lg">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{toastMessage}</span>
              </span>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs text-zinc-400 truncate max-w-[200px]">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-medium text-zinc-200 whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sair</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E50914] hover:bg-[#C80711] text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Entrar com Google</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {!authReady ? (
          <div className="py-20 text-center text-sm text-zinc-400">
            Verificando autenticação...
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto my-12 rounded-2xl bg-[#18191F] border border-white/10 p-8 text-center space-y-5">
            <div className="w-12 h-12 rounded-xl bg-[#E50914]/15 text-[#FF5A63] mx-auto flex items-center justify-center">
              <Package className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">
                Acesso do Administrador
              </h1>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Entre com sua conta Google autorizada ({BOOTSTRAP_ADMIN_EMAIL}) para editar produtos, categorias, preços e configurações da vitrine.
              </p>
            </div>
            {authError && (
              <p className="text-xs text-[#FF6B73] bg-[#E50914]/10 p-3 rounded-lg">
                {authError}
              </p>
            )}
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-zinc-200 text-[#111215] text-sm font-bold cursor-pointer transition-colors"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Entrar com Google</span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="max-w-md mx-auto my-12 rounded-2xl bg-[#18191F] border border-white/10 p-8 text-center space-y-4">
            <h1 className="font-display text-xl font-bold text-white">
              Conta sem permissão de administrador
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Você entrou como <strong className="text-white">{user.email}</strong>. Apenas a conta administrativa autorizada ({BOOTSTRAP_ADMIN_EMAIL}) pode alterar o catálogo.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/18 text-sm font-medium text-white cursor-pointer"
              >
                Trocar conta
              </button>
              <button
                type="button"
                onClick={onExitAdmin}
                className="px-4 py-2 rounded-lg bg-[#E50914] hover:bg-[#C80711] text-sm font-semibold text-white cursor-pointer"
              >
                Voltar à vitrine
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Cloud Sync Prompt if catalog isn't seeded to Firestore yet */}
            {(!productsFromCloud || !categoriesFromCloud) && (
              <div className="p-4 rounded-xl bg-[#1B1D24] border border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-display text-sm font-bold text-white">
                    Catálogo inicial pronto para publicar na nuvem
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Publique os {products.length} produtos e {categories.length} categorias iniciais no Firestore ou comece editando qualquer item abaixo.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleManualSeed}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-[#042311] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <CloudUpload className="w-4 h-4" aria-hidden="true" />
                  <span>{isSaving ? 'Publicando...' : 'Publicar catálogo inicial'}</span>
                </button>
              </div>
            )}

            {/* Admin Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'produtos'}
                  onClick={() => {
                    setActiveTab('produtos');
                    setEditingProduct(null);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    activeTab === 'produtos'
                      ? 'bg-white text-[#111215] font-semibold'
                      : 'bg-[#1A1B22] text-zinc-300 hover:text-white'
                  }`}
                >
                  <Package className="w-4 h-4" aria-hidden="true" />
                  <span>Produtos ({products.length})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'categorias'}
                  onClick={() => setActiveTab('categorias')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    activeTab === 'categorias'
                      ? 'bg-white text-[#111215] font-semibold'
                      : 'bg-[#1A1B22] text-zinc-300 hover:text-white'
                  }`}
                >
                  <FolderOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Categorias ({categories.length})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'configuracoes'}
                  onClick={() => setActiveTab('configuracoes')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    activeTab === 'configuracoes'
                      ? 'bg-white text-[#111215] font-semibold'
                      : 'bg-[#1A1B22] text-zinc-300 hover:text-white'
                  }`}
                >
                  <Settings className="w-4 h-4" aria-hidden="true" />
                  <span>Loja &amp; WhatsApp</span>
                </button>
              </div>
            </div>

            {/* TAB 1: PRODUTOS */}
            {activeTab === 'produtos' && !editingProduct && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative w-full sm:w-80">
                    <Search
                      className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filtrar produtos..."
                      className="w-full rounded-lg bg-[#18191F] border border-white/10 pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleStartNewProduct}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E50914] hover:bg-[#C80711] text-sm font-semibold text-white whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Novo Produto</span>
                  </button>
                </div>

                {/* High-Density Product Table */}
                <div className="rounded-xl border border-white/10 bg-[#16171C] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 text-xs font-semibold text-zinc-400 bg-[#121318]">
                          <th className="py-3 px-4">Produto</th>
                          <th className="py-3 px-4">Categoria</th>
                          <th className="py-3 px-4 text-right">Preço Base</th>
                          <th className="py-3 px-4 text-center">Mais Pedidos</th>
                          <th className="py-3 px-4 text-center">Status</th>
                          <th className="py-3 px-4 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8 text-sm">
                        {filteredProducts.map((prod) => (
                          <tr key={prod.id} className="hover:bg-white/[0.03] transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-10 rounded overflow-hidden bg-[#22242C] shrink-0 border border-white/10">
                                  <ProductCoverArtwork
                                    imageUrl={prod.imageUrl}
                                    vectorVariant={prod.vectorVariant}
                                    title={prod.title}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-semibold text-white truncate max-w-[260px]">
                                    {prod.title}
                                  </div>
                                  <div className="text-xs text-zinc-400 truncate max-w-[260px]">
                                    {prod.formats.length} formatos · {prod.finishes.length} acabamentos
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs text-zinc-300 whitespace-nowrap">
                              {prod.categoryLabel}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-white whitespace-nowrap">
                              {formatBRL(prod.basePrice)}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => handleToggleProductFlag(prod, 'popular')}
                                aria-label={`Alternar destaque Mais Pedidos para ${prod.title}`}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                                  prod.popular
                                    ? 'bg-amber-500/15 text-amber-300'
                                    : 'bg-white/6 text-zinc-400 hover:text-zinc-200'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{prod.popular ? 'Sim' : 'Não'}</span>
                              </button>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => handleToggleProductFlag(prod, 'active')}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                                  prod.active
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : 'bg-zinc-700/40 text-zinc-400'
                                }`}
                              >
                                {prod.active ? (
                                  <>
                                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Visível</span>
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Oculto</span>
                                  </>
                                )}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQuickPricingProduct(JSON.parse(JSON.stringify(prod)))
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#25D366]/15 hover:bg-[#25D366]/25 text-xs font-semibold text-[#4AE382] cursor-pointer"
                                >
                                  <DollarSign className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Preços e Qtds</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsCreatingNew(false);
                                    setEditingProduct(JSON.parse(JSON.stringify(prod)));
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/10 hover:bg-white/18 text-xs font-medium text-white cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Editar</span>
                                </button>

                                {confirmDeleteProdId === prod.id ? (
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() => handleDeleteProduct(prod.id)}
                                      className="px-2.5 py-1.5 rounded-md bg-[#E50914] text-xs font-semibold text-white cursor-pointer"
                                    >
                                      Confirmar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteProdId(null)}
                                      className="px-2 py-1.5 rounded-md bg-white/8 text-xs text-zinc-300 cursor-pointer"
                                    >
                                      Cancelar
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteProdId(prod.id)}
                                    aria-label={`Excluir ${prod.title}`}
                                    className="p-1.5 rounded-md text-zinc-400 hover:text-[#FF5A63] hover:bg-white/8 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}

                        {filteredProducts.length === 0 && (
                          <tr>
                            <td colSpan={6} className="py-12 text-center text-sm text-zinc-400">
                              Nenhum produto encontrado.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* PRODUCT EDITOR VIEW */}
            {activeTab === 'produtos' && editingProduct && (
              <ProductEditorForm
                product={editingProduct}
                categories={categories}
                isNew={isCreatingNew}
                isSaving={isSaving}
                onCancel={() => {
                  setEditingProduct(null);
                  setIsCreatingNew(false);
                }}
                onSave={handleSaveProduct}
              />
            )}

            {/* TAB 2: CATEGORIAS */}
            {activeTab === 'categorias' && (
              <div className="max-w-3xl space-y-6">
                <form
                  onSubmit={handleCreateCategory}
                  className="p-4 rounded-xl bg-[#16171C] border border-white/10 flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="text"
                    value={newCategoryLabel}
                    onChange={(e) => setNewCategoryLabel(e.target.value)}
                    placeholder="Nome da nova categoria (ex.: Brindes Corporativos)"
                    maxLength={80}
                    className="flex-1 rounded-lg bg-[#111215] border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/35"
                  />
                  <button
                    type="submit"
                    disabled={isSaving || !newCategoryLabel.trim()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#E50914] hover:bg-[#C80711] text-sm font-semibold text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Adicionar Categoria</span>
                  </button>
                </form>

                <div className="rounded-xl border border-white/10 bg-[#16171C] divide-y divide-white/8">
                  {categories.map((cat) => {
                    const isEditing = editingCategoryId === cat.id && editingCategoryDraft;
                    return (
                      <div
                        key={cat.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        {isEditing ? (
                          <div className="flex-1 flex flex-wrap items-center gap-3">
                            <input
                              type="text"
                              value={editingCategoryDraft.label}
                              onChange={(e) =>
                                setEditingCategoryDraft({
                                  ...editingCategoryDraft,
                                  label: e.target.value,
                                })
                              }
                              maxLength={80}
                              className="flex-1 min-w-[180px] rounded-lg bg-[#111215] border border-white/20 px-3 py-1.5 text-sm text-white"
                            />
                            <label className="flex items-center gap-2 text-xs text-zinc-300">
                              <span>Ordem:</span>
                              <input
                                type="number"
                                min={0}
                                max={999}
                                value={editingCategoryDraft.order}
                                onChange={(e) =>
                                  setEditingCategoryDraft({
                                    ...editingCategoryDraft,
                                    order: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-16 rounded-lg bg-[#111215] border border-white/20 px-2 py-1.5 font-mono text-xs text-white"
                              />
                            </label>
                            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editingCategoryDraft.active}
                                onChange={(e) =>
                                  setEditingCategoryDraft({
                                    ...editingCategoryDraft,
                                    active: e.target.checked,
                                  })
                                }
                              />
                              <span>Ativa</span>
                            </label>
                          </div>
                        ) : (
                          <div>
                            <div className="font-semibold text-white text-sm flex items-center gap-2.5">
                              <span>{cat.label}</span>
                              {!cat.active && (
                                <span className="text-xs text-zinc-500">(Oculta)</span>
                              )}
                            </div>
                            <div className="font-mono text-xs text-zinc-500 mt-0.5">
                              ID: {cat.id} · Ordem: {cat.order}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-2 shrink-0">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={handleSaveCategoryEdit}
                                className="px-3 py-1.5 rounded-md bg-[#25D366] text-[#042311] text-xs font-bold cursor-pointer"
                              >
                                Salvar
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryId(null);
                                  setEditingCategoryDraft(null);
                                }}
                                className="px-3 py-1.5 rounded-md bg-white/8 text-xs text-zinc-300 cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategoryId(cat.id);
                                  setEditingCategoryDraft({ ...cat });
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/10 hover:bg-white/18 text-xs font-medium text-white cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Editar</span>
                              </button>

                              {confirmDeleteCatId === cat.id ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => handleDeleteCategory(cat.id)}
                                    className="px-2.5 py-1.5 rounded-md bg-[#E50914] text-xs font-semibold text-white cursor-pointer"
                                  >
                                    Excluir
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteCatId(null)}
                                    className="px-2 py-1.5 rounded-md bg-white/8 text-xs text-zinc-300 cursor-pointer"
                                  >
                                    Não
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCatId(cat.id)}
                                  aria-label={`Excluir categoria ${cat.label}`}
                                  className="p-1.5 rounded-md text-zinc-400 hover:text-[#FF5A63] hover:bg-white/8 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: CONFIGURAÇÕES DA LOJA */}
            {activeTab === 'configuracoes' && (
              <form
                onSubmit={handleSaveSettings}
                className="max-w-2xl rounded-xl bg-[#16171C] border border-white/10 p-6 space-y-5"
              >
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Configurações Gerais da Vitrine
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Alterações salvas aqui atualizam imediatamente para todos os clientes.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Nome da Gráfica
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={settingsDraft.storeName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, storeName: e.target.value })
                    }
                    className="w-full rounded-lg bg-[#111215] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    WhatsApp Comercial (DDD + Número)
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={20}
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                    }
                    className="w-full rounded-lg bg-[#111215] border border-white/12 px-3.5 py-2.5 font-mono text-sm text-white focus:outline-none focus:border-white/35"
                  />
                  <div className="mt-1.5 text-xs text-zinc-400">
                    Número formatado:{' '}
                    <span className="font-mono text-zinc-200">
                      +55 {formatPhoneDisplay(normalizeWhatsAppDigits(settingsDraft.whatsappNumber))}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Título Principal do Banner
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={settingsDraft.heroTitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })
                    }
                    className="w-full rounded-lg bg-[#111215] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Subtítulo do Banner
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={320}
                    value={settingsDraft.heroSubtitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })
                    }
                    className="w-full rounded-lg bg-[#111215] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-white/35 resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E50914] hover:bg-[#C80711] text-sm font-semibold text-white cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar Configurações'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      {quickPricingProduct && (
        <QuickPricingModal
          product={quickPricingProduct}
          isSaving={isSaving}
          onClose={() => setQuickPricingProduct(null)}
          onSave={async (updated) => {
            await handleSaveProduct(updated);
            setQuickPricingProduct(null);
          }}
        />
      )}
    </div>
  );
}

interface ProductEditorFormProps {
  product: StoreProduct;
  categories: StoreCategory[];
  isNew: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onSave: (product: StoreProduct) => void;
}

function ProductEditorForm({
  product,
  categories,
  isNew,
  isSaving,
  onCancel,
  onSave,
}: ProductEditorFormProps) {
  const [draft, setDraft] = useState<StoreProduct>(product);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    onSave(draft);
  };

  const updateOptionList = (
    key: 'formats' | 'materials' | 'finishes',
    index: number,
    patch: Partial<ProductOption>
  ) => {
    const next = [...draft[key]];
    next[index] = { ...next[index], ...patch };
    setDraft({ ...draft, [key]: next });
  };

  const addOptionItem = (key: 'formats' | 'materials' | 'finishes', labelPrefix: string) => {
    if (draft[key].length >= 20) return;
    setDraft({
      ...draft,
      [key]: [
        ...draft[key],
        {
          id: `opt-${Date.now()}`,
          label: `${labelPrefix} ${draft[key].length + 1}`,
          detail: '',
          priceMultiplier: 1,
        },
      ],
    });
  };

  const removeOptionItem = (key: 'formats' | 'materials' | 'finishes', index: number) => {
    if (draft[key].length <= 1) return;
    setDraft({
      ...draft,
      [key]: draft[key].filter((_, i) => i !== index),
    });
  };

  const updateQtyTier = (index: number, patch: Partial<QuantityTier>) => {
    const next = [...draft.quantities];
    next[index] = { ...next[index], ...patch };
    const nextBase = getLowestTierPrice(next, draft.basePrice);
    setDraft({ ...draft, quantities: next, basePrice: nextBase });
  };

  const addQtyTier = () => {
    if (draft.quantities.length >= 20) return;
    const lastTier = draft.quantities[draft.quantities.length - 1];
    const lastQty = lastTier?.qty ?? 100;
    const lastPrice =
      typeof lastTier?.fixedPrice === 'number'
        ? lastTier.fixedPrice
        : Math.round(draft.basePrice * (lastTier?.multiplier ?? 1) * 100) / 100;
    const nextQty = lastQty * 2;
    const nextPrice = Math.round(lastPrice * 1.5 * 100) / 100;
    const nextList: QuantityTier[] = [
      ...draft.quantities,
      {
        qty: nextQty,
        label: `${nextQty} unidades`,
        multiplier: draft.basePrice > 0 ? nextPrice / draft.basePrice : 1,
        fixedPrice: nextPrice,
        discountNote: '',
      },
    ];
    setDraft({
      ...draft,
      quantities: nextList,
      basePrice: getLowestTierPrice(nextList, draft.basePrice),
    });
  };

  const removeQtyTier = (index: number) => {
    if (draft.quantities.length <= 1) return;
    const nextList = draft.quantities.filter((_, i) => i !== index);
    setDraft({
      ...draft,
      quantities: nextList,
      basePrice: getLowestTierPrice(nextList, draft.basePrice),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-[#16171C] border border-white/10 p-6 space-y-8"
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            {isNew ? 'Criar Novo Produto' : `Editar: ${product.title}`}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Ajuste capa, formatos, materiais, acabamentos e preços antes de salvar.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-medium text-zinc-200 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>Cancelar</span>
        </button>
      </div>

      {/* Main Info + Cover Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
        <div className="space-y-3">
          <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#22242C] border border-white/10">
            <ProductCoverArtwork
              imageUrl={draft.imageUrl}
              vectorVariant={draft.vectorVariant}
              title={draft.title || 'Prévia'}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Capa pronta do estúdio
            </label>
            <select
              value={draft.imageUrl ?? ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  imageUrl: e.target.value || undefined,
                })
              }
              className="w-full rounded-lg bg-[#111215] border border-white/12 px-2.5 py-2 text-xs text-white"
            >
              <option value="">Usar capa gráfica vetorial</option>
              {PRESET_STUDIO_IMAGES.map((img) => (
                <option key={img.url} value={img.url}>
                  {img.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Ou URL de imagem externa
            </label>
            <input
              type="text"
              value={draft.imageUrl ?? ''}
              onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value || undefined })}
              placeholder="https://..."
              maxLength={1000}
              className="w-full rounded-lg bg-[#111215] border border-white/12 px-2.5 py-2 text-xs text-white placeholder:text-zinc-500"
            />
          </div>

          {!draft.imageUrl && (
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Estilo da capa vetorial
              </label>
              <select
                value={draft.vectorVariant ?? 'black-foil'}
                onChange={(e) =>
                  setDraft({ ...draft, vectorVariant: e.target.value as VectorCoverVariant })
                }
                className="w-full rounded-lg bg-[#111215] border border-white/12 px-2.5 py-2 text-xs text-white"
              >
                {VECTOR_VARIANTS.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Nome do Produto
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Ex.: Cartão de Visita Couchê 300g"
                className="w-full rounded-lg bg-[#111215] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Categoria
              </label>
                <select
                  value={draft.category}
                  onChange={(e) => {
                    const cat = categories.find((c) => c.id === e.target.value);
                    setDraft({
                      ...draft,
                      category: e.target.value,
                      categoryLabel: cat?.label ?? draft.categoryLabel,
                    });
                  }}
                  className="w-full rounded-lg bg-[#111215] border border-white/12 px-3 py-2 text-sm text-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                  {draft.category && !categories.some((c) => c.id === draft.category) && (
                    <option value={draft.category}>
                      {draft.categoryLabel || draft.category}
                    </option>
                  )}
                </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Descrição curta (exibida no card)
            </label>
            <input
              type="text"
              required
              maxLength={300}
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              placeholder="Resumo objetivo do material..."
              className="w-full rounded-lg bg-[#111215] border border-white/12 px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Preço Base (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={draft.basePrice}
                onChange={(e) =>
                  setDraft({ ...draft, basePrice: parseFloat(e.target.value) || 0 })
                }
                className="w-full rounded-lg bg-[#111215] border border-white/12 px-3 py-2 font-mono text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Prazo de Produção
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={draft.productionTime}
                onChange={(e) => setDraft({ ...draft, productionTime: e.target.value })}
                placeholder="Ex.: 2 a 3 dias úteis"
                className="w-full rounded-lg bg-[#111215] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Ordem na vitrine
              </label>
              <input
                type="number"
                min="0"
                max="10000"
                value={draft.order}
                onChange={(e) => setDraft({ ...draft, order: parseInt(e.target.value, 10) || 0 })}
                className="w-full rounded-lg bg-[#111215] border border-white/12 px-3 py-2 font-mono text-sm text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-zinc-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
              />
              <span>Visível na vitrine</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.popular)}
                onChange={(e) => setDraft({ ...draft, popular: e.target.checked })}
              />
              <span>Exibir em Mais Pedidos</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.featuredInHero)}
                onChange={(e) => setDraft({ ...draft, featuredInHero: e.target.checked })}
              />
              <span>Destaque do Banner Principal</span>
            </label>
          </div>
        </div>
      </div>

      {/* Option Lists: Formatos, Materiais, Acabamentos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4 border-t border-white/10">
        {(
          [
            { key: 'formats', title: 'Formatos / Tamanhos', prefix: 'Formato' },
            { key: 'materials', title: 'Materiais / Papéis', prefix: 'Material' },
            { key: 'finishes', title: 'Acabamentos', prefix: 'Acabamento' },
          ] as const
        ).map((section) => (
          <div key={section.key} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-200">{section.title}</h3>
              <button
                type="button"
                onClick={() => addOptionItem(section.key, section.prefix)}
                className="inline-flex items-center gap-1 text-xs text-[#FF6B73] hover:text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Adicionar</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {draft[section.key].map((opt, idx) => (
                <div
                  key={`${section.key}-${idx}`}
                  className="p-3 rounded-lg bg-[#111215] border border-white/10 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) =>
                        updateOptionList(section.key, idx, { label: e.target.value })
                      }
                      placeholder="Nome da opção"
                      className="flex-1 rounded bg-[#18191F] border border-white/10 px-2.5 py-1.5 text-xs text-white"
                    />
                    {draft[section.key].length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeOptionItem(section.key, idx)}
                        aria-label="Remover opção"
                        className="text-zinc-500 hover:text-[#FF5A63] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt.detail ?? ''}
                      onChange={(e) =>
                        updateOptionList(section.key, idx, { detail: e.target.value })
                      }
                      placeholder="Detalhe (opcional)"
                      className="flex-1 rounded bg-[#18191F] border border-white/10 px-2.5 py-1 text-[11px] text-zinc-300"
                    />
                    <label className="flex items-center gap-1 text-[11px] text-zinc-400 shrink-0">
                      <span>+ R$</span>
                      <input
                        type="number"
                        step="0.50"
                        value={opt.priceAdd ?? 0}
                        onChange={(e) =>
                          updateOptionList(section.key, idx, {
                            priceAdd: parseFloat(e.target.value) || 0,
                            priceMultiplier: 1,
                          })
                        }
                        title="Acréscimo de valor em R$ para esta opção"
                        className="w-16 rounded bg-[#18191F] border border-white/10 px-1.5 py-1 font-mono text-[11px] text-white"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Quantidades e Valores Diretos */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-zinc-200">
            Quantidades e Valores (R$)
          </h3>
          <button
            type="button"
            onClick={addQtyTier}
            className="inline-flex items-center gap-1 text-xs text-[#FF6B73] hover:text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Adicionar Quantidade</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {draft.quantities.map((tier, idx) => {
            const effectivePrice = getTierEffectivePrice(tier, draft.basePrice);
            return (
              <div
                key={`qty-${idx}`}
                className="p-3 rounded-lg bg-[#111215] border border-white/10 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="flex flex-col gap-0.5 flex-1">
                    <span className="text-[10px] text-zinc-400">Quantidade</span>
                    <input
                      type="number"
                      min="1"
                      value={tier.qty}
                      onChange={(e) => {
                        const q = Math.max(1, parseInt(e.target.value, 10) || 1);
                        updateQtyTier(idx, { qty: q, label: `${q} unidades` });
                      }}
                      className="w-full rounded bg-[#18191F] border border-white/10 px-2 py-1 font-mono text-xs text-white"
                    />
                  </label>

                  <label className="flex flex-col gap-0.5 flex-1">
                    <span className="text-[10px] text-emerald-400 font-medium">Valor (R$)</span>
                    <input
                      type="number"
                      step="0.10"
                      min="0"
                      value={effectivePrice}
                      onChange={(e) => {
                        const val = Math.max(0, parseFloat(e.target.value) || 0);
                        updateQtyTier(idx, {
                          fixedPrice: val,
                          multiplier: draft.basePrice > 0 ? val / draft.basePrice : 1,
                        });
                      }}
                      className="w-full rounded bg-[#18191F] border border-emerald-500/35 px-2 py-1 font-mono text-xs font-semibold text-white"
                    />
                  </label>

                  {draft.quantities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQtyTier(idx)}
                      aria-label="Remover quantidade"
                      className="text-zinc-500 hover:text-[#FF5A63] p-1 mt-3 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={tier.label}
                  onChange={(e) => updateQtyTier(idx, { label: e.target.value })}
                  placeholder="Ex.: 500 unidades"
                  className="w-full rounded bg-[#18191F] border border-white/10 px-2 py-1 text-xs text-zinc-200"
                />

                <input
                  type="text"
                  value={tier.discountNote ?? ''}
                  onChange={(e) => updateQtyTier(idx, { discountNote: e.target.value })}
                  placeholder="Nota opcional (ex.: Mais pedido)"
                  className="w-full rounded bg-[#18191F] border border-white/10 px-2 py-1 text-[11px] text-zinc-300"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Save / Cancel Bar */}
      <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-lg bg-white/8 hover:bg-white/15 text-sm font-medium text-zinc-200 cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-[#042311] text-sm font-bold cursor-pointer disabled:opacity-50"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>{isSaving ? 'Salvando...' : 'Salvar Produto na Vitrine'}</span>
        </button>
      </div>
    </form>
  );
}

function getTierEffectivePrice(tier: QuantityTier, basePrice: number): number {
  if (typeof tier.fixedPrice === 'number' && tier.fixedPrice >= 0) {
    return Math.round(tier.fixedPrice * 100) / 100;
  }
  return Math.round(basePrice * (tier.multiplier || 1) * 100) / 100;
}

function getLowestTierPrice(tiers: QuantityTier[], fallbackBase: number): number {
  if (tiers.length === 0) return fallbackBase;
  const prices = tiers.map((t) => getTierEffectivePrice(t, fallbackBase));
  return Math.min(...prices);
}

interface QuickPricingModalProps {
  product: StoreProduct;
  isSaving: boolean;
  onClose: () => void;
  onSave: (product: StoreProduct) => Promise<void>;
}

function QuickPricingModal({
  product,
  isSaving,
  onClose,
  onSave,
}: QuickPricingModalProps) {
  const [tiers, setTiers] = useState<QuantityTier[]>(() =>
    product.quantities.map((q) => ({
      ...q,
      fixedPrice: getTierEffectivePrice(q, product.basePrice),
    }))
  );

  const lowestPrice = useMemo(
    () => getLowestTierPrice(tiers, product.basePrice),
    [tiers, product.basePrice]
  );

  const handleUpdate = (index: number, patch: Partial<QuantityTier>) => {
    setTiers((prev) => prev.map((t, i) => (i === index ? { ...t, ...patch } : t)));
  };

  const handleAdd = () => {
    if (tiers.length >= 20) return;
    const last = tiers[tiers.length - 1];
    const nextQty = (last?.qty ?? 100) * 2;
    const nextPrice = Math.round((last?.fixedPrice ?? product.basePrice) * 1.5 * 100) / 100;
    setTiers((prev) => [
      ...prev,
      {
        qty: nextQty,
        label: `${nextQty} unidades`,
        multiplier: 1,
        fixedPrice: nextPrice,
        discountNote: '',
      },
    ]);
  };

  const handleRemove = (index: number) => {
    if (tiers.length <= 1) return;
    setTiers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const minPrice = getLowestTierPrice(tiers, product.basePrice);
    const normalizedTiers = tiers.map((t) => ({
      ...t,
      multiplier: minPrice > 0 ? (t.fixedPrice ?? minPrice) / minPrice : 1,
    }));
    await onSave({
      ...product,
      basePrice: minPrice,
      quantities: normalizedTiers,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-pricing-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#16171C] border border-white/12 p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#4AE382]">
              Edição Rápida de Valores e Quantidades
            </div>
            <h2 id="quick-pricing-title" className="font-display text-xl font-bold text-white mt-0.5">
              {product.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 rounded-md bg-white/8 hover:bg-white/15 flex items-center justify-center text-zinc-300 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="grid grid-cols-[90px_1fr_130px_36px] gap-2.5 px-1 text-[11px] font-semibold text-zinc-400">
            <span>Qtd</span>
            <span>Rótulo exibido</span>
            <span>Valor (R$)</span>
            <span />
          </div>

          {tiers.map((tier, idx) => (
            <div
              key={`qp-${idx}`}
              className="grid grid-cols-[90px_1fr_130px_36px] gap-2.5 items-center"
            >
              <input
                type="number"
                min="1"
                required
                value={tier.qty}
                onChange={(e) => {
                  const q = Math.max(1, parseInt(e.target.value, 10) || 1);
                  handleUpdate(idx, { qty: q, label: `${q} unidades` });
                }}
                className="rounded-lg bg-[#111215] border border-white/12 px-2.5 py-2 font-mono text-sm text-white"
              />

              <input
                type="text"
                required
                maxLength={40}
                value={tier.label}
                onChange={(e) => handleUpdate(idx, { label: e.target.value })}
                placeholder="Ex.: 250 unidades"
                className="rounded-lg bg-[#111215] border border-white/12 px-3 py-2 text-sm text-white"
              />

              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={tier.fixedPrice ?? 0}
                onChange={(e) =>
                  handleUpdate(idx, {
                    fixedPrice: Math.max(0, parseFloat(e.target.value) || 0),
                  })
                }
                className="rounded-lg bg-[#111215] border border-emerald-500/40 px-3 py-2 font-mono text-sm font-semibold text-white"
              />

              <button
                type="button"
                disabled={tiers.length <= 1}
                onClick={() => handleRemove(idx)}
                aria-label="Remover faixa"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-[#FF5A63] hover:bg-white/8 disabled:opacity-30 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF6B73] hover:text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Adicionar nova faixa de quantidade</span>
        </button>

        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-zinc-400">
            Valor inicial exibido no card:{' '}
            <span className="font-mono font-bold text-white">{formatBRL(lowestPrice)}</span>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white/8 hover:bg-white/15 text-sm font-medium text-zinc-200 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-[#042311] text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{isSaving ? 'Salvando...' : 'Salvar Valores'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
