import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CATEGORIES,
  DEFAULT_WHATSAPP_NUMBER,
  PRINT_PRODUCTS,
  PrintProduct,
  ProductOption,
  QuantityTier,
  VectorCoverVariant,
} from '../data/catalog';
import { BOOTSTRAP_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from './firebase';

export interface StoreCategory {
  id: string;
  label: string;
  order: number;
  active: boolean;
}

export interface StoreProduct extends PrintProduct {
  active: boolean;
  order: number;
}

export interface StoreSettings {
  whatsappNumber: string;
  storeName: string;
  heroTitle: string;
  heroSubtitle: string;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  storeName: 'Franato Cards Impressos',
  heroTitle: 'Seus impressos com acabamento profissional em poucos cliques.',
  heroSubtitle:
    'Escolha a capa do material desejado, selecione o tamanho e acabamento e envie seu pedido pronto direto para o nosso WhatsApp.',
};

export const DEFAULT_CATEGORIES: StoreCategory[] = CATEGORIES.filter(
  (c) => c.id !== 'todos'
).map((c, index) => ({
  id: c.id,
  label: c.label,
  order: index,
  active: true,
}));

export const DEFAULT_PRODUCTS: StoreProduct[] = PRINT_PRODUCTS.map((p, index) => ({
  ...p,
  active: true,
  order: index,
}));

export function slugifyId(text: string, fallback = 'item'): string {
  const cleaned = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}

function clampString(val: string, maxLen: number, fallback = ''): string {
  const trimmed = (val ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function sanitizeOptions(options: ProductOption[], defaultLabel: string): ProductOption[] {
  const list = (options ?? [])
    .slice(0, 20)
    .map((o, idx) => {
      const item: ProductOption = {
        id: slugifyId(o.id || o.label, `opt-${idx + 1}`),
        label: clampString(o.label, 80, `${defaultLabel} ${idx + 1}`),
        priceMultiplier:
          typeof o.priceMultiplier === 'number' && o.priceMultiplier > 0
            ? Math.round(o.priceMultiplier * 100000) / 100000
            : 1,
      };
      if (typeof o.priceAdd === 'number' && !Number.isNaN(o.priceAdd)) {
        item.priceAdd = Math.max(-100000, Math.min(100000, Math.round(o.priceAdd * 100) / 100));
      }
      if (o.detail?.trim()) {
        item.detail = clampString(o.detail, 120);
      }
      return item;
    });

  if (list.length === 0) {
    return [{ id: 'padrao', label: defaultLabel, priceMultiplier: 1 }];
  }
  return list;
}

function sanitizeQuantities(quantities: QuantityTier[]): QuantityTier[] {
  const list = (quantities ?? [])
    .slice(0, 20)
    .map((q) => {
      const qty = Math.max(1, Math.round(Number(q.qty) || 1));
      const tier: QuantityTier = {
        qty,
        label: clampString(q.label, 40, `${qty} unidades`),
        multiplier:
          typeof q.multiplier === 'number' && q.multiplier > 0
            ? Math.round(q.multiplier * 1000) / 1000
            : 1,
      };
      if (typeof q.fixedPrice === 'number' && q.fixedPrice >= 0) {
        tier.fixedPrice = Math.min(1000000, Math.round(q.fixedPrice * 100) / 100);
      }
      if (q.variantPrices && typeof q.variantPrices === 'object') {
        const cleanVariants: Record<string, number> = {};
        Object.entries(q.variantPrices)
          .slice(0, 30)
          .forEach(([k, v]) => {
            const cleanKey = clampString(k, 80);
            if (cleanKey && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
              cleanVariants[cleanKey] = Math.min(1000000, Math.round(v * 100) / 100);
            }
          });
        if (Object.keys(cleanVariants).length > 0) {
          tier.variantPrices = cleanVariants;
        }
      }
      if (q.discountNote?.trim()) {
        tier.discountNote = clampString(q.discountNote, 32);
      }
      return tier;
    });

  if (list.length === 0) {
    return [{ qty: 100, label: '100 unidades', multiplier: 1 }];
  }
  return list;
}

export function isLegacyPanfletoProduct(prod: StoreProduct): boolean {
  if (prod.id !== 'panfleto-couche-promocional') return false;
  const hasOldPaper = prod.materials.some(
    (m) => m.id === 'couche-90' || m.id === 'couche-115' || m.id === 'couche-150'
  );
  const hasOldFinish = prod.finishes.some((f) => f.id === '4x0');
  const has4x4Finish = prod.finishes.some((f) => f.id === '4x4');
  const hasNo4x4Matrix =
    has4x4Finish &&
    !prod.quantities.some((q) => typeof q.variantPrices?.['10x15|4x4'] === 'number');
  return hasOldPaper || hasOldFinish || hasNo4x4Matrix;
}

export function isLegacyBannerProduct(prod: StoreProduct): boolean {
  if (prod.id !== 'banner-lona-440g') return false;
  const hasOldBasePrice = Math.abs(prod.basePrice - 59.9) < 0.01;
  const hasNew120x80 = prod.formats.some((f) => f.id === '120x80');
  return hasOldBasePrice || !hasNew120x80;
}

export function isLegacyCatalogProduct(prod: StoreProduct): boolean {
  return isLegacyPanfletoProduct(prod) || isLegacyBannerProduct(prod);
}

function mergeUpdatedDefaultProduct(cloudProd: StoreProduct): StoreProduct {
  const latestDefault = DEFAULT_PRODUCTS.find((p) => p.id === cloudProd.id);
  if (!latestDefault) return cloudProd;
  return {
    ...latestDefault,
    active: cloudProd.active,
    popular: cloudProd.popular,
    featuredInHero: cloudProd.featuredInHero,
    order: cloudProd.order,
    imageUrl: cloudProd.imageUrl ?? latestDefault.imageUrl,
  };
}

export function subscribeToCatalog(callbacks: {
  onCategories: (categories: StoreCategory[], fromCloud: boolean) => void;
  onProducts: (products: StoreProduct[], fromCloud: boolean) => void;
  onSettings: (settings: StoreSettings, fromCloud: boolean) => void;
  onError?: (error: Error) => void;
}): () => void {
  const unsubCats = onSnapshot(
    collection(db, 'categories'),
    (snapshot) => {
      if (snapshot.empty) {
        callbacks.onCategories(DEFAULT_CATEGORIES, false);
        return;
      }
      const items: StoreCategory[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            label: String(data.label ?? d.id),
            order: typeof data.order === 'number' ? data.order : 0,
            active: data.active !== false,
          };
        })
        .sort((a, b) => a.order - b.order);
      callbacks.onCategories(items, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      } catch (err) {
        callbacks.onError?.(err as Error);
      }
    }
  );

  const unsubProds = onSnapshot(
    collection(db, 'products'),
    (snapshot) => {
      if (snapshot.empty) {
        callbacks.onProducts(DEFAULT_PRODUCTS, false);
        return;
      }
      const items: StoreProduct[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          const rawBase = Number(data.basePrice);
          const safeBasePrice = Number.isFinite(rawBase) && rawBase >= 0 ? rawBase : 0;
          const rawFormats = Array.isArray(data.formats) ? (data.formats as ProductOption[]) : [];
          const rawMaterials = Array.isArray(data.materials) ? (data.materials as ProductOption[]) : [];
          const rawFinishes = Array.isArray(data.finishes) ? (data.finishes as ProductOption[]) : [];
          const rawQuantities = Array.isArray(data.quantities) ? (data.quantities as QuantityTier[]) : [];

          const mapped: StoreProduct = {
            id: String(data.id ?? d.id),
            title: String(data.title ?? 'Produto'),
            subtitle: String(data.subtitle ?? ''),
            category: String(data.category ?? 'cartoes') as PrintProduct['category'],
            categoryLabel: String(data.categoryLabel ?? 'Impressos'),
            productionTime: String(data.productionTime ?? '2 dias úteis'),
            basePrice: safeBasePrice,
            imageUrl: typeof data.imageUrl === 'string' && data.imageUrl ? data.imageUrl : undefined,
            vectorVariant:
              typeof data.vectorVariant === 'string' && data.vectorVariant
                ? (data.vectorVariant as VectorCoverVariant)
                : undefined,
            featuredInHero: Boolean(data.featuredInHero),
            popular: Boolean(data.popular),
            active: data.active !== false,
            order: typeof data.order === 'number' ? data.order : 0,
            formats: sanitizeOptions(rawFormats, 'Formato Padrão'),
            materials: sanitizeOptions(rawMaterials, 'Material Padrão'),
            finishes: sanitizeOptions(rawFinishes, 'Acabamento Padrão'),
            quantities: sanitizeQuantities(rawQuantities),
          };
          return isLegacyCatalogProduct(mapped) ? mergeUpdatedDefaultProduct(mapped) : mapped;
        })
        .sort((a, b) => a.order - b.order);
      callbacks.onProducts(items, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'products');
      } catch (err) {
        callbacks.onError?.(err as Error);
      }
    }
  );

  const unsubSettings = onSnapshot(
    doc(db, 'settings', 'store'),
    (snap) => {
      if (!snap.exists()) {
        callbacks.onSettings(DEFAULT_STORE_SETTINGS, false);
        return;
      }
      const data = snap.data();
      callbacks.onSettings(
        {
          whatsappNumber: String(data.whatsappNumber ?? DEFAULT_WHATSAPP_NUMBER),
          storeName: String(data.storeName ?? DEFAULT_STORE_SETTINGS.storeName),
          heroTitle: String(data.heroTitle ?? DEFAULT_STORE_SETTINGS.heroTitle),
          heroSubtitle: String(data.heroSubtitle ?? DEFAULT_STORE_SETTINGS.heroSubtitle),
        },
        true
      );
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'settings/store');
      } catch (err) {
        callbacks.onError?.(err as Error);
      }
    }
  );

  return () => {
    unsubCats();
    unsubProds();
    unsubSettings();
  };
}

export async function checkIsUserAdmin(uid: string, email?: string | null): Promise<boolean> {
  if (email === BOOTSTRAP_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function syncLegacyDefaultsToFirestore(): Promise<boolean> {
  const targetIds = ['panfleto-couche-promocional', 'banner-lona-440g'];
  let anySynced = false;
  for (const targetId of targetIds) {
    try {
      const snap = await getDoc(doc(db, 'products', targetId));
      if (!snap.exists()) continue;
      const data = snap.data();
      const cloudProd: StoreProduct = {
        id: String(data.id ?? snap.id),
        title: String(data.title ?? ''),
        subtitle: String(data.subtitle ?? ''),
        category: String(data.category ?? 'cartoes'),
        categoryLabel: String(data.categoryLabel ?? 'Impressos'),
        productionTime: String(data.productionTime ?? '2 dias úteis'),
        basePrice: Number(data.basePrice) || 0,
        imageUrl: typeof data.imageUrl === 'string' && data.imageUrl ? data.imageUrl : undefined,
        featuredInHero: Boolean(data.featuredInHero),
        popular: Boolean(data.popular),
        active: data.active !== false,
        order: typeof data.order === 'number' ? data.order : 0,
        formats: Array.isArray(data.formats) ? (data.formats as ProductOption[]) : [],
        materials: Array.isArray(data.materials) ? (data.materials as ProductOption[]) : [],
        finishes: Array.isArray(data.finishes) ? (data.finishes as ProductOption[]) : [],
        quantities: Array.isArray(data.quantities) ? (data.quantities as QuantityTier[]) : [],
      };
      if (!isLegacyCatalogProduct(cloudProd)) continue;
      await saveProductToFirestore(mergeUpdatedDefaultProduct(cloudProd));
      anySynced = true;
    } catch {
      // Ignore individual sync error
    }
  }
  return anySynced;
}

export async function seedInitialCatalogToFirestore(): Promise<void> {
  try {
    const [existingCatsSnap, existingProdsSnap, existingSettingsSnap] = await Promise.all([
      getDocs(collection(db, 'categories')),
      getDocs(collection(db, 'products')),
      getDoc(doc(db, 'settings', 'store')),
    ]);

    const existingCatIds = new Set(existingCatsSnap.docs.map((d) => d.id));
    const existingProdIds = new Set(existingProdsSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    let writeCount = 0;

    DEFAULT_CATEGORIES.forEach((cat) => {
      if (existingCatIds.has(cat.id)) return;
      const ref = doc(db, 'categories', cat.id);
      batch.set(ref, {
        id: cat.id,
        label: clampString(cat.label, 80, cat.id),
        order: cat.order,
        active: cat.active,
        updatedAt: serverTimestamp(),
      });
      writeCount++;
    });

    DEFAULT_PRODUCTS.forEach((prod) => {
      if (existingProdIds.has(prod.id)) return;
      const ref = doc(db, 'products', prod.id);
      const payload: Record<string, unknown> = {
        id: prod.id,
        title: clampString(prod.title, 120, 'Produto'),
        subtitle: clampString(prod.subtitle, 300, 'Material impresso'),
        category: slugifyId(prod.category, 'cartoes'),
        categoryLabel: clampString(prod.categoryLabel, 80, 'Impressos'),
        productionTime: clampString(prod.productionTime, 60, '2 dias úteis'),
        basePrice: Math.max(0, Number(prod.basePrice) || 0),
        featuredInHero: Boolean(prod.featuredInHero),
        popular: Boolean(prod.popular),
        active: Boolean(prod.active),
        order: Number(prod.order) || 0,
        formats: sanitizeOptions(prod.formats, 'Formato Padrão'),
        materials: sanitizeOptions(prod.materials, 'Material Padrão'),
        finishes: sanitizeOptions(prod.finishes, 'Acabamento Padrão'),
        quantities: sanitizeQuantities(prod.quantities),
        updatedAt: serverTimestamp(),
      };
      if (prod.imageUrl) payload.imageUrl = clampString(prod.imageUrl, 1000);
      if (prod.vectorVariant) payload.vectorVariant = clampString(prod.vectorVariant, 40);
      batch.set(ref, payload);
      writeCount++;
    });

    if (!existingSettingsSnap.exists()) {
      batch.set(doc(db, 'settings', 'store'), {
        whatsappNumber: DEFAULT_STORE_SETTINGS.whatsappNumber,
        storeName: DEFAULT_STORE_SETTINGS.storeName,
        heroTitle: DEFAULT_STORE_SETTINGS.heroTitle,
        heroSubtitle: DEFAULT_STORE_SETTINGS.heroSubtitle,
        updatedAt: serverTimestamp(),
      });
      writeCount++;
    }

    if (writeCount > 0) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed_catalog');
  }
}

export async function saveCategoryToFirestore(category: StoreCategory): Promise<void> {
  const safeId = slugifyId(category.id || category.label, `cat-${Date.now()}`);
  const path = `categories/${safeId}`;
  try {
    await setDoc(doc(db, 'categories', safeId), {
      id: safeId,
      label: clampString(category.label, 80, 'Nova Categoria'),
      order: Math.max(0, Math.min(10000, Math.round(Number(category.order) || 0))),
      active: Boolean(category.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategoryFromFirestore(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveProductToFirestore(product: StoreProduct): Promise<void> {
  const safeId = slugifyId(product.id || product.title, `prod-${Date.now()}`);
  const path = `products/${safeId}`;
  const payload: Record<string, unknown> = {
    id: safeId,
    title: clampString(product.title, 120, 'Novo Produto'),
    subtitle: clampString(product.subtitle, 300, 'Material impresso personalizado'),
    category: slugifyId(product.category, 'cartoes'),
    categoryLabel: clampString(product.categoryLabel, 80, 'Impressos'),
    productionTime: clampString(product.productionTime, 60, '2 a 3 dias úteis'),
    basePrice: Math.max(0, Math.min(1000000, Math.round((Number(product.basePrice) || 0) * 100) / 100)),
    featuredInHero: Boolean(product.featuredInHero),
    popular: Boolean(product.popular),
    active: Boolean(product.active),
    order: Math.max(0, Math.min(10000, Math.round(Number(product.order) || 0))),
    formats: sanitizeOptions(product.formats, 'Formato Padrão'),
    materials: sanitizeOptions(product.materials, 'Material Padrão'),
    finishes: sanitizeOptions(product.finishes, 'Acabamento Padrão'),
    quantities: sanitizeQuantities(product.quantities),
    updatedAt: serverTimestamp(),
  };

  if (product.imageUrl?.trim()) {
    payload.imageUrl = clampString(product.imageUrl, 1000);
  }
  if (product.vectorVariant?.trim()) {
    payload.vectorVariant = clampString(product.vectorVariant, 40);
  }

  try {
    await setDoc(doc(db, 'products', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveStoreSettingsToFirestore(settings: StoreSettings): Promise<void> {
  const path = 'settings/store';
  const cleanDigits = settings.whatsappNumber.replace(/\D/g, '');
  const safeDigits = cleanDigits.length >= 8 ? cleanDigits.slice(0, 20) : DEFAULT_WHATSAPP_NUMBER;
  try {
    await setDoc(doc(db, 'settings', 'store'), {
      whatsappNumber: safeDigits,
      storeName: clampString(settings.storeName, 100, DEFAULT_STORE_SETTINGS.storeName),
      heroTitle: clampString(settings.heroTitle, 160, DEFAULT_STORE_SETTINGS.heroTitle),
      heroSubtitle: clampString(settings.heroSubtitle, 320, DEFAULT_STORE_SETTINGS.heroSubtitle),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
