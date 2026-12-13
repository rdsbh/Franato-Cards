export type CategoryId = string;

export interface ProductOption {
  id: string;
  label: string;
  detail?: string;
  priceMultiplier?: number;
  priceAdd?: number;
}

export interface QuantityTier {
  qty: number;
  label: string;
  multiplier: number;
  fixedPrice?: number;
  variantPrices?: Record<string, number>;
  discountNote?: string;
}

export type VectorCoverVariant =
  | 'black-foil'
  | 'perf-window'
  | 'wind-banner'
  | 'menu-fold'
  | 'kraft-tag';

export interface PrintProduct {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  categoryLabel: string;
  productionTime: string;
  basePrice: number; // Base price for first quantity tier
  imageUrl?: string;
  vectorVariant?: VectorCoverVariant;
  featuredInHero?: boolean;
  heroSummary?: string;
  popular?: boolean;
  formats: ProductOption[];
  materials: ProductOption[];
  finishes: ProductOption[];
  quantities: QuantityTier[];
}

export interface ConfiguredOrderItem {
  uid: string;
  productId: string;
  productTitle: string;
  categoryLabel: string;
  formatLabel: string;
  materialLabel: string;
  finishLabel: string;
  quantityLabel: string;
  quantityCount: number;
  artworkStatus: 'Pronta (PDF/CDR/AI)' | 'Preciso de criação da arte';
  notes: string;
  unitPrice: number;
  totalPrice: number;
  cartQty?: number;
  imageUrl?: string;
  vectorVariant?: VectorCoverVariant;
}

export const DEFAULT_WHATSAPP_NUMBER = '5511999999999';

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'todos', label: 'Todo o Catálogo' },
  { id: 'cartoes', label: 'Cartões de Visita' },
  { id: 'adesivos', label: 'Adesivos & Rótulos' },
  { id: 'banners', label: 'Banners & Lonas' },
  { id: 'panfletos', label: 'Panfletos & Folders' },
  { id: 'embalagens', label: 'Embalagens & Tags' },
];

export const PRINT_PRODUCTS: PrintProduct[] = [
  {
    id: 'cartao-verniz-localizado',
    title: 'Cartão de Visita Verniz Localizado',
    subtitle: 'Toque aveludado com destaque brilhante sobre logotipo e detalhes.',
    category: 'cartoes',
    categoryLabel: 'Cartões de Visita',
    productionTime: '2 a 3 dias úteis',
    basePrice: 89.9,
    imageUrl: '/src/assets/images/cover_cartao_visita_1795875206274.jpg',
    featuredInHero: true,
    heroSummary:
      'Couchê 300g com laminação fosca frente e verso e verniz UV localizado de alta precisão. Ideal para marcas que exigem presença imediata na primeira troca de contato.',
    popular: true,
    formats: [
      { id: '9x5', label: '9 × 5 cm (Padrão Brasileiro)', detail: 'Corte reto clássico', priceMultiplier: 1 },
      { id: '85x55', label: '8,5 × 5,5 cm (Padrão Europeu)', detail: 'Formato compacto de bolso', priceMultiplier: 1.05 },
      { id: '9x5-round', label: '9 × 5 cm Cantos Arredondados', detail: '4 cantos arredondados 5mm', priceMultiplier: 1.18 },
      { id: '5x5-quad', label: '5 × 5 cm Quadrado', detail: 'Design moderno para marcas criativas', priceMultiplier: 1.12 },
    ],
    materials: [
      { id: 'couche-300', label: 'Couchê 300g Fosco', detail: 'Alta rigidez e definição', priceMultiplier: 1 },
      { id: 'supremo-300', label: 'Cartão Supremo 300g', detail: 'Verso branco fosco para anotações', priceMultiplier: 1.12 },
    ],
    finishes: [
      { id: 'lam-fosca-uv', label: 'Laminação Fosca + Verniz Localizado', detail: 'Contraste tátil no logo', priceMultiplier: 1 },
      { id: 'uv-total', label: 'Verniz UV Total Brilho (4×4)', detail: 'Brilho intenso frente e verso', priceMultiplier: 0.88 },
      { id: 'sem-lam', label: 'Couchê Sem Laminação (4×4)', detail: 'Acabamento econômico fosco natural', priceMultiplier: 0.78 },
    ],
    quantities: [
      { qty: 250, label: '250 unidades', multiplier: 1 },
      { qty: 500, label: '500 unidades', multiplier: 1.35, discountNote: 'Melhor custo/un' },
      { qty: 1000, label: '1.000 unidades', multiplier: 1.75, discountNote: 'Mais pedido' },
      { qty: 2500, label: '2.500 unidades', multiplier: 3.1, discountNote: 'Atacado' },
    ],
  },
  {
    id: 'adesivo-vinil-recorte',
    title: 'Adesivo Vinil Recorte Personalizado',
    subtitle: 'À prova d’água com recorte eletrônico no contorno exato da sua marca.',
    category: 'adesivos',
    categoryLabel: 'Adesivos & Rótulos',
    productionTime: '2 dias úteis',
    basePrice: 64.9,
    imageUrl: '/src/assets/images/cover_adesivo_vinil_1795875207109.jpg',
    featuredInHero: true,
    heroSummary:
      'Vinil automotivo de alta aderência, resistente ao sol, umidade e lavagem. Entregue em cartelas com meio-corte especial para destaque rápido.',
    popular: true,
    formats: [
      { id: '5x5', label: '5 × 5 cm (Redondo ou Especial)', detail: 'Ideal para copos e embalagens', priceMultiplier: 1 },
      { id: '7x7', label: '7 × 7 cm (Médio)', detail: 'Ótima leitura para logos e QR Code', priceMultiplier: 1.35 },
      { id: '10x10', label: '10 × 10 cm (Grande)', detail: 'Para caixas, notebooks e vitrines', priceMultiplier: 1.85 },
      { id: 'cartela-a4', label: 'Cartela A4 (Múltiplos Adesivos)', detail: 'Folha 21 × 29,7 cm com meio-corte', priceMultiplier: 2.1 },
    ],
    materials: [
      { id: 'vinil-brilho', label: 'Vinil Adesivo Brilho', detail: 'Cores vibrantes e superfície lisa', priceMultiplier: 1 },
      { id: 'vinil-fosco', label: 'Vinil Adesivo Fosco', detail: 'Zero reflexo em fotos e embalagens', priceMultiplier: 1.05 },
      { id: 'vinil-transp', label: 'Vinil Transparente', detail: 'Efeito integrado em vidros e frascos', priceMultiplier: 1.15 },
    ],
    finishes: [
      { id: 'meio-corte', label: 'Recorte Especial (Contorno)', detail: 'Formato livre seguindo o desenho', priceMultiplier: 1 },
      { id: 'corte-reto', label: 'Corte Reto / Quadrado Individual', detail: 'Entregue cortado peça a peça', priceMultiplier: 0.95 },
      { id: 'lam-uv-prot', label: 'Laminação Protetora Anti-Risco', detail: 'Proteção extra para uso externo', priceMultiplier: 1.25 },
    ],
    quantities: [
      { qty: 50, label: '50 unidades', multiplier: 1 },
      { qty: 100, label: '100 unidades', multiplier: 1.45 },
      { qty: 250, label: '250 unidades', multiplier: 2.35, discountNote: 'Mais pedido' },
      { qty: 500, label: '500 unidades', multiplier: 3.6, discountNote: 'Economia' },
    ],
  },
  {
    id: 'banner-lona-440g',
    title: 'Banner Lona 440g Alta Definição',
    subtitle: 'Comunicação visual de impacto para fachadas, eventos e pontos de venda.',
    category: 'banners',
    categoryLabel: 'Banners & Lonas',
    productionTime: '24h a 48h',
    basePrice: 97,
    imageUrl: '/src/assets/images/cover_banner_lona_1795875206534.jpg',
    featuredInHero: true,
    heroSummary:
      'Impressão digital eco-solvente em 1440 DPI sobre lona tramada 440g de alta resistência. Pronto para pendurar com bastão, ponteiras e corda ou ilhós.',
    popular: true,
    formats: [
      { id: '60x90', label: '0,60 × 0,90 m (60 × 90 cm)', detail: 'Ideal para vitrines e tripés', priceMultiplier: 1 },
      { id: '120x80', label: '1,20 × 0,80 m (120 × 80 cm)', detail: 'Mais visibilidade na calçada e fachada', priceMultiplier: 1.5454 },
      { id: '100x150', label: '1,00 × 1,50 m (Grande Formato)', detail: 'Fachadas e palcos de eventos', priceMultiplier: 2.1 },
      { id: '120x180', label: '1,20 × 1,80 m (Gigante)', detail: 'Máximo alcance visual externo', priceMultiplier: 2.85 },
    ],
    materials: [
      { id: 'lona-brilho', label: 'Lona Frontlight Brilho 440g', detail: 'Contraste intenso ao ar livre', priceMultiplier: 1 },
      { id: 'lona-fosca', label: 'Lona Fosca Anti-Reflexo 440g', detail: 'Perfeita para fotos e iluminação interna', priceMultiplier: 1.12 },
    ],
    finishes: [
      { id: 'bastao-corda', label: 'Bastão + Ponteiras + Corda', detail: 'Pronto para pendurar na hora', priceMultiplier: 1 },
      { id: 'ilhos', label: 'Bainha Reforçada + Ilhós Metálicos', detail: 'Para esticar em grades e paredes', priceMultiplier: 1.15 },
      { id: 'refile', label: 'Refile Reto (Sem Bastão)', detail: 'Apenas a lona impressa refilada', priceMultiplier: 0.9 },
    ],
    quantities: [
      { qty: 1, label: '1 unidade', multiplier: 1 },
      { qty: 2, label: '2 unidades', multiplier: 1.85 },
      { qty: 5, label: '5 unidades', multiplier: 4.2, discountNote: 'Combo loja' },
      { qty: 10, label: '10 unidades', multiplier: 7.8, discountNote: 'Atacado' },
    ],
  },
  {
    id: 'panfleto-couche-promocional',
    title: 'Panfleto & Flyer Couchê',
    subtitle: 'Alta tiragem em Couchê 70g com cores vivas para campanhas, delivery e lançamentos.',
    category: 'panfletos',
    categoryLabel: 'Panfletos & Folders',
    productionTime: '2 a 3 dias úteis',
    basePrice: 159.9,
    imageUrl: '/src/assets/images/cover_panfleto_folder_1795875206822.jpg',
    popular: true,
    formats: [
      { id: '10x15', label: '10 × 15 cm (A6 Compacto)', detail: 'Ideal para entrega rápida e balcão', priceMultiplier: 1 },
      { id: '15x21', label: '15 × 21 cm (A5 Tradicional)', detail: 'Espaço equilibrado para ofertas', priceMultiplier: 1.55 },
      { id: '21x297', label: '21 × 29,7 cm (A4 Folha Inteira)', detail: 'Cardápios, tablóides e portfólios', priceMultiplier: 2.4 },
    ],
    materials: [
      { id: 'couche-70', label: 'Couchê Brilho 70g', detail: 'Leve e econômico para grandes tiragens', priceMultiplier: 1 },
    ],
    finishes: [
      { id: '4x1', label: 'Impressão Só Frente (4×1)', detail: 'Impressão colorida só frente', priceMultiplier: 1 },
      { id: '4x4', label: 'Frente e Verso Colorido (4×4)', detail: 'Aproveitamento total dos dois lados', priceMultiplier: 1.22 },
      { id: '4x4-uv', label: 'Frente/Verso + Verniz UV Brilho', detail: 'Acabamento espelhado resistente', priceMultiplier: 1.38 },
    ],
    quantities: [
      {
        qty: 1000,
        label: '1.000 unidades',
        multiplier: 1,
        fixedPrice: 159.9,
        variantPrices: { '10x15|4x4': 210.0 },
        discountNote: 'Mais pedido',
      },
      {
        qty: 2500,
        label: '2.500 unidades',
        multiplier: 1.594,
        fixedPrice: 254.9,
        variantPrices: { '10x15|4x4': 310.0 },
      },
      {
        qty: 5000,
        label: '5.000 unidades',
        multiplier: 2.689,
        fixedPrice: 429.9,
        variantPrices: { '10x15|4x4': 497.0 },
      },
      {
        qty: 10000,
        label: '10.000 unidades',
        multiplier: 4.502,
        fixedPrice: 719.9,
        variantPrices: { '10x15|4x4': 810.0 },
        discountNote: 'Melhor preço/mil',
      },
    ],
  },
  {
    id: 'rotulo-bopp-embalagem',
    title: 'Rótulos BOPP & Lacres Delivery',
    subtitle: 'Rótulos impermeáveis para potes, cosméticos, bebidas e caixas.',
    category: 'embalagens',
    categoryLabel: 'Embalagens & Tags',
    productionTime: '2 dias úteis',
    basePrice: 79.9,
    imageUrl: '/src/assets/images/cover_rotulo_embalagem_1795875207747.jpg',
    popular: true,
    formats: [
      { id: '4x4', label: '4 × 4 cm (Lacre / Tampa)', detail: 'Perfeito para frascos e copos', priceMultiplier: 1 },
      { id: '6x4', label: '6 × 4 cm (Retangular)', detail: 'Padrão marmitex e potes de 250g', priceMultiplier: 1.25 },
      { id: '8x5', label: '8 × 5 cm (Rótulo Principal)', detail: 'Garrafas, cosméticos e caixas', priceMultiplier: 1.55 },
      { id: '10x8', label: '10 × 8 cm (Grande / Delivery)', detail: 'Para sacolas kraft e caixas pizza', priceMultiplier: 1.9 },
    ],
    materials: [
      { id: 'bopp-brilho', label: 'BOPP Branco Brilho (Impermeável)', detail: 'Suporta geladeira e freezer', priceMultiplier: 1 },
      { id: 'bopp-fosco', label: 'BOPP Fosco Premium', detail: 'Estética artesanal sofisticada', priceMultiplier: 1.08 },
      { id: 'kraft-adesivo', label: 'Papel Adesivo Kraft Natural', detail: 'Visual rústico e sustentável', priceMultiplier: 1.12 },
    ],
    finishes: [
      { id: 'corte-especial', label: 'Corte Especial no Formato', detail: 'Redondo, oval ou personalizado', priceMultiplier: 1 },
      { id: 'lacre-seguranca', label: 'Corte Lacre Picotado', detail: 'Picote de segurança para delivery', priceMultiplier: 1.15 },
    ],
    quantities: [
      { qty: 100, label: '100 unidades', multiplier: 1 },
      { qty: 250, label: '250 unidades', multiplier: 1.65 },
      { qty: 500, label: '500 unidades', multiplier: 2.55, discountNote: 'Mais pedido' },
      { qty: 1000, label: '1.000 unidades', multiplier: 3.9 },
    ],
  },
  {
    id: 'cartao-black-hot-stamping',
    title: 'Cartão Black Edition Hot Stamping',
    subtitle: 'Papel preto na massa com gravação metálica em ouro, prata ou cobre.',
    category: 'cartoes',
    categoryLabel: 'Cartões de Visita',
    productionTime: '4 a 5 dias úteis',
    basePrice: 179.9,
    vectorVariant: 'black-foil',
    popular: true,
    formats: [
      { id: '9x5', label: '9 × 5 cm (Clássico)', detail: 'Proporção executiva tradicional', priceMultiplier: 1 },
      { id: '9x4', label: '9 × 4 cm (Slim Executivo)', detail: 'Corte estreito contemporâneo', priceMultiplier: 1.05 },
      { id: '85x55', label: '8,5 × 5,5 cm (Europeu)', detail: 'Encaixe exato em carteiras slim', priceMultiplier: 1.08 },
    ],
    materials: [
      { id: 'colorplus-300', label: 'Color Plus Los Angeles 300g', detail: 'Preto tingido na massa (borda preta)', priceMultiplier: 1 },
      { id: 'duplex-600', label: 'Duplex Preto Extra Grosso 600g', detail: 'Espessura rígida de alto impacto', priceMultiplier: 1.45 },
    ],
    finishes: [
      { id: 'hot-ouro', label: 'Hot Stamping Dourado', detail: 'Aplicação metálica brilhante', priceMultiplier: 1 },
      { id: 'hot-prata', label: 'Hot Stamping Prata', detail: 'Brilho frio e técnico', priceMultiplier: 1 },
      { id: 'hot-cobre', label: 'Hot Stamping Cobre + Relevo Seco', detail: 'Alto relevo tátil + metalizado', priceMultiplier: 1.28 },
    ],
    quantities: [
      { qty: 100, label: '100 unidades', multiplier: 1 },
      { qty: 250, label: '250 unidades', multiplier: 1.55 },
      { qty: 500, label: '500 unidades', multiplier: 2.3, discountNote: 'Exclusivo' },
    ],
  },
  {
    id: 'adesivo-perfurado-vitrine',
    title: 'Adesivo Perfurado & Vitrine',
    subtitle: 'Privacidade interna com comunicação externa visível para lojas e carros.',
    category: 'adesivos',
    categoryLabel: 'Adesivos & Rótulos',
    productionTime: '2 dias úteis',
    basePrice: 89.9,
    vectorVariant: 'perf-window',
    formats: [
      { id: '100x100', label: '100 × 100 cm (1 m²)', detail: 'Ideal para portas de vidro padrão', priceMultiplier: 1 },
      { id: '150x100', label: '150 × 100 cm (1,5 m²)', detail: 'Para vidraças comerciais médias', priceMultiplier: 1.45 },
      { id: '200x120', label: '200 × 120 cm (2,4 m²)', detail: 'Cobertura ampla de fachada', priceMultiplier: 2.2 },
      { id: 'vidro-traseiro', label: 'Vidro Traseiro Automotivo (140 × 65 cm)', detail: 'Medida universal para veículos', priceMultiplier: 1.15 },
    ],
    materials: [
      { id: 'perfurado-50', label: 'Vinil Perfurado 50/50', detail: 'Visão externa impressa + visão interna livre', priceMultiplier: 1 },
      { id: 'vinil-blackout', label: 'Vinil Leitoso Blackout', detail: 'Bloqueio total da luz e fundo cinza', priceMultiplier: 0.92 },
    ],
    finishes: [
      { id: 'refile-vitrine', label: 'Refile Exato + Tubo de Envio', detail: 'Pronto para aplicação no vidro', priceMultiplier: 1 },
      { id: 'espátula', label: 'Kit Aplicação (Com Espátula)', detail: 'Inclui espátula de feltro profissional', priceMultiplier: 1.12 },
    ],
    quantities: [
      { qty: 1, label: '1 unidade', multiplier: 1 },
      { qty: 2, label: '2 unidades', multiplier: 1.85 },
      { qty: 4, label: '4 unidades', multiplier: 3.4 },
    ],
  },
  {
    id: 'wind-banner-bandeira',
    title: 'Wind Banner Promocional',
    subtitle: 'Bandeira dupla face com rotação ao vento para calçadas, feiras e eventos.',
    category: 'banners',
    categoryLabel: 'Banners & Lonas',
    productionTime: '3 a 4 dias úteis',
    basePrice: 229.9,
    vectorVariant: 'wind-banner',
    formats: [
      { id: '200cm', label: '2,00 m Altura (Modelo P)', detail: 'Compacto para interiores e lojas', priceMultiplier: 1 },
      { id: '250cm', label: '2,50 m Altura (Modelo M)', detail: 'Altura ideal para calçadas', priceMultiplier: 1.22 },
      { id: '300cm', label: '3,00 m Altura (Modelo G)', detail: 'Visibilidade máxima à distância', priceMultiplier: 1.45 },
    ],
    materials: [
      { id: 'poliester-duplo', label: 'Tecido Poliéster Sublimado Dupla Face', detail: 'Estampa nítida dos dois lados', priceMultiplier: 1 },
    ],
    finishes: [
      { id: 'kit-faca', label: 'Kit Completo (Base + Haste + Tecido) Corte Faca', detail: 'Estrutura desmontável com bolsa', priceMultiplier: 1 },
      { id: 'kit-gota', label: 'Kit Completo (Base + Haste + Tecido) Corte Gota', detail: 'Formato gota aerodinâmico', priceMultiplier: 1.05 },
      { id: 'refil-tecido', label: 'Somente Refil de Tecido (Sem Base)', detail: 'Para quem já possui a haste', priceMultiplier: 0.58 },
    ],
    quantities: [
      { qty: 1, label: '1 kit completo', multiplier: 1 },
      { qty: 2, label: '2 kits completos', multiplier: 1.88, discountNote: 'Par entrada' },
      { qty: 4, label: '4 kits completos', multiplier: 3.55 },
    ],
  },
  {
    id: 'folder-cardapio-dobrado',
    title: 'Folder 2 Dobras & Cardápio',
    subtitle: 'Apresentações institucionais e cardápios com vinco preciso e laminação.',
    category: 'panfletos',
    categoryLabel: 'Panfletos & Folders',
    productionTime: '3 dias úteis',
    basePrice: 169.9,
    vectorVariant: 'menu-fold',
    formats: [
      { id: 'a4-2dobras', label: 'A4 Aberto (21 × 29,7 cm) · 2 Dobras', detail: 'Fecha em 10 × 21 cm (6 painéis)', priceMultiplier: 1 },
      { id: 'a4-1dobra', label: 'A4 Aberto (21 × 29,7 cm) · 1 Dobra', detail: 'Fecha em 15 × 21 cm (4 painéis)', priceMultiplier: 0.95 },
      { id: 'a3-1dobra', label: 'A3 Aberto (42 × 29,7 cm) · Cardápio', detail: 'Fecha em A4 (21 × 29,7 cm)', priceMultiplier: 1.65 },
    ],
    materials: [
      { id: 'couche-150', label: 'Couchê Brilho 150g', detail: 'Leve e dobrável sem craquelar', priceMultiplier: 1 },
      { id: 'couche-250', label: 'Couchê Fosco 250g', detail: 'Estrutura rígida para cardápios', priceMultiplier: 1.32 },
    ],
    finishes: [
      { id: 'vinco-dobra', label: 'Vinco + Dobra Mecânica (4×4)', detail: 'Entregue já dobrado', priceMultiplier: 1 },
      { id: 'lam-fosca', label: 'Laminação Fosca Anti-Umidade', detail: 'Permite limpeza com pano úmido', priceMultiplier: 1.35 },
      { id: 'plastificacao', label: 'Plastificação Polaseal Rígida', detail: 'Blindagem total para restaurantes', priceMultiplier: 1.55 },
    ],
    quantities: [
      { qty: 50, label: '50 unidades', multiplier: 0.65 },
      { qty: 100, label: '100 unidades', multiplier: 1 },
      { qty: 250, label: '250 unidades', multiplier: 1.55 },
      { qty: 500, label: '500 unidades', multiplier: 2.2 },
    ],
  },
  {
    id: 'tag-kraft-personalizada',
    title: 'Tags Kraft & Cartão de Agradecimento',
    subtitle: 'Valorize o unboxing de roupas, joias, doces e kits presenteáveis.',
    category: 'embalagens',
    categoryLabel: 'Embalagens & Tags',
    productionTime: '2 a 3 dias úteis',
    basePrice: 74.9,
    vectorVariant: 'kraft-tag',
    formats: [
      { id: '5x9', label: '5 × 9 cm (Tag Retangular)', detail: 'Padrão vestuário e acessórios', priceMultiplier: 1 },
      { id: '45x7', label: '4,5 × 7 cm (Tag Compacta)', detail: 'Ideal para bijuterias e doces', priceMultiplier: 0.9 },
      { id: '10x15-agrad', label: '10 × 15 cm (Cartão Agradecimento)', detail: 'Sem furo, para colocar na caixa', priceMultiplier: 1.35 },
    ],
    materials: [
      { id: 'kraft-280', label: 'Papel Kraft Natural 280g', detail: 'Fibra orgânica firme e elegante', priceMultiplier: 1 },
      { id: 'triplex-300', label: 'Cartão Triplex Branco 300g', detail: 'Fidelidade máxima de cores vivas', priceMultiplier: 1.05 },
    ],
    finishes: [
      { id: 'furo-4mm', label: 'Furo Superior 4mm + Corte Reto', detail: 'Pronto para cordão ou pino', priceMultiplier: 1 },
      { id: 'corte-esp', label: 'Furo 4mm + Ponta Chanfrada', detail: 'Corte clássico de etiqueta', priceMultiplier: 1.15 },
      { id: 'sem-furo', label: 'Sem Furo (Cartão Postagem)', detail: 'Para envio dentro da embalagem', priceMultiplier: 0.95 },
    ],
    quantities: [
      { qty: 100, label: '100 unidades', multiplier: 1 },
      { qty: 250, label: '250 unidades', multiplier: 1.55 },
      { qty: 500, label: '500 unidades', multiplier: 2.25, discountNote: 'Mais pedido' },
      { qty: 1000, label: '1.000 unidades', multiplier: 3.3 },
    ],
  },
];

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function calculateConfiguredPrice(
  product: PrintProduct,
  format: ProductOption,
  material: ProductOption,
  finish: ProductOption,
  quantity: QuantityTier
): number {
  const exactKey3 = `${format.id}|${material.id}|${finish.id}`;
  const exactKey2 = `${format.id}|${finish.id}`;
  const exactOverride =
    quantity.variantPrices?.[exactKey3] ?? quantity.variantPrices?.[exactKey2];
  if (typeof exactOverride === 'number' && exactOverride >= 0) {
    return Math.max(0, Math.round(exactOverride * 100) / 100);
  }

  const tierBase =
    typeof quantity.fixedPrice === 'number' && quantity.fixedPrice >= 0
      ? quantity.fixedPrice
      : product.basePrice * quantity.multiplier;
  const fMult = format.priceMultiplier ?? 1;
  const mMult = material.priceMultiplier ?? 1;
  const finMult = finish.priceMultiplier ?? 1;
  const fAdd = format.priceAdd ?? 0;
  const mAdd = material.priceAdd ?? 0;
  const finAdd = finish.priceAdd ?? 0;
  const raw = tierBase * fMult * mMult * finMult + fAdd + mAdd + finAdd;
  return Math.max(0, Math.round(raw * 100) / 100);
}

export function formatPhoneDisplay(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, '');
  const local = digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return rawDigits;
}

export function normalizeWhatsAppDigits(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (!digits) return DEFAULT_WHATSAPP_NUMBER;
  if (digits.startsWith('55') && digits.length >= 12) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

export function buildSingleProductWhatsAppMessage(item: Omit<ConfiguredOrderItem, 'uid'>): string {
  const lines = [
    `Olá, equipe *Franato Cards Impressos*! Gostaria de fechar o pedido abaixo:`,
    ``,
    `*Produto:* ${item.productTitle}`,
    `*Formato / Tamanho:* ${item.formatLabel}`,
    `*Material / Papel:* ${item.materialLabel}`,
    `*Acabamento:* ${item.finishLabel}`,
    `*Quantidade:* ${item.quantityLabel}`,
    `*Situação da Arte:* ${item.artworkStatus}`,
    `*Valor Estimado:* ${formatBRL(item.totalPrice)}`,
  ];

  if (item.notes.trim()) {
    lines.push(`*Observações:* ${item.notes.trim()}`);
  }

  lines.push(``, `Aguardo as instruções para envio da arte e pagamento.`);
  return lines.join('\n');
}

export interface CartCheckoutMeta {
  shippingLabel?: string;
  shippingCost?: number;
  couponCode?: string;
  discountAmount?: number;
}

export function buildCartWhatsAppMessage(
  items: ConfiguredOrderItem[],
  customerName = '',
  deliveryMethod = '',
  meta?: CartCheckoutMeta
): string {
  const subtotal = items.reduce(
    (sum, item) => sum + item.totalPrice * (item.cartQty ?? 1),
    0
  );
  const shippingCost = meta?.shippingCost ?? 0;
  const discountAmount = meta?.discountAmount ?? 0;
  const total = Math.max(0, subtotal - discountAmount + shippingCost);
  const totalCount = items.reduce((sum, item) => sum + (item.cartQty ?? 1), 0);

  const lines = [
    `Olá, equipe *Franato Cards Impressos*! Gostaria de finalizar o seguinte pedido (${totalCount} ${
      totalCount === 1 ? 'item' : 'itens'
    }):`,
    ``,
  ];

  items.forEach((item, index) => {
    const mult = item.cartQty ?? 1;
    const lineTotal = item.totalPrice * mult;
    lines.push(
      `*${index + 1}. ${item.productTitle}*${mult > 1 ? ` (×${mult})` : ''}`,
      `• Formato: ${item.formatLabel}`,
      `• Material: ${item.materialLabel}`,
      `• Acabamento: ${item.finishLabel}`,
      `• Quantidade: ${item.quantityLabel}${mult > 1 ? ` × ${mult}` : ''}`,
      `• Arte: ${item.artworkStatus}`,
      `• Subtotal: ${formatBRL(lineTotal)}`
    );
    if (item.notes.trim()) {
      lines.push(`• Obs: ${item.notes.trim()}`);
    }
    lines.push(``);
  });

  lines.push(`*Subtotal:* ${formatBRL(subtotal)}`);
  if (discountAmount > 0 && meta?.couponCode) {
    lines.push(`*Cupom (${meta.couponCode}):* -${formatBRL(discountAmount)}`);
  }
  if (meta?.shippingLabel) {
    lines.push(
      `*${meta.shippingLabel}:* ${shippingCost > 0 ? formatBRL(shippingCost) : 'Grátis'}`
    );
  }
  lines.push(`*Total do Pedido:* ${formatBRL(total)}`);

  if (customerName.trim()) {
    lines.push(`*Cliente:* ${customerName.trim()}`);
  }
  if (deliveryMethod) {
    lines.push(`*Entrega:* ${deliveryMethod}`);
  }
  lines.push(``, `Aguardo confirmação para envio dos arquivos e pagamento.`);

  return lines.join('\n');
}

export function getWhatsAppUrl(phoneDigits: string, message: string): string {
  const normalized = normalizeWhatsAppDigits(phoneDigits);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
