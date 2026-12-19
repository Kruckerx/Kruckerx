// Conteúdo inicial do cardápio.
// Somente dados confirmados no briefing do proprietário entram com descrição e preço.
// Itens marcados com needsReview precisam ser completados pelo painel (/admin).

export type SeedCategory = {
  slug: string;
  name: string;
  description: string;
  section: "new" | "originals" | "combos" | "special" | "sides" | "drinks" | "build";
};

export const seedCategories: SeedCategory[] = [
  { slug: "new-burgers", name: "New Burgers", description: "", section: "new" },
  { slug: "originals", name: "iFome Originals", description: "", section: "originals" },
  { slug: "combos", name: "Combos", description: "", section: "combos" },
  { slug: "piscina-de-cheddar", name: "Piscina de Cheddar na Barca", description: "", section: "special" },
  { slug: "batatas", name: "Batatas", description: "", section: "sides" },
  { slug: "bebidas", name: "Bebidas", description: "", section: "drinks" },
  { slug: "monte-o-seu", name: "Monte o seu", description: "", section: "build" },
];

export type SeedProduct = {
  category: string;
  slug: string;
  name: string;
  description: string;
  ingredients: string[];
  priceCents: number | null;
  kind?: "item" | "combo" | "build";
  pricingMode?: "fixed" | "sum";
  comboSlots?: { label: string; categories: string[] }[];
  needsReview?: boolean;
  featured?: boolean;
  available?: boolean;
};

export const seedProducts: SeedProduct[] = [
  // NEW BURGERS — dados do briefing
  {
    category: "new-burgers",
    slug: "flamor",
    name: "Flamor",
    description:
      "Brioche selado na manteiga, burger artesanal de 150 g, queijo derretido, picles, alface, cebola, tomate, ketchup e ifomenese Original.",
    ingredients: ["Brioche selado na manteiga", "Burger artesanal 150 g", "Queijo derretido", "Picles", "Alface", "Cebola", "Tomate", "Ketchup", "ifomenese Original"],
    priceCents: 2799,
    featured: true,
  },
  {
    category: "new-burgers",
    slug: "smoke-rush",
    name: "Smoke Rush",
    description: "Brioche, burger artesanal de 150 g, cheddar, cebola caramelizada, bacon e ifomenese Smoke.",
    ingredients: ["Brioche", "Burger artesanal 150 g", "Cheddar", "Cebola caramelizada", "Bacon", "ifomenese Smoke"],
    priceCents: 2950,
  },
  {
    category: "new-burgers",
    slug: "secret-crown",
    name: "Secret Crown",
    description: "Burger artesanal de 150 g, cheddar, picles artesanal, cebola roxa, bacon e molho Secret.",
    ingredients: ["Burger artesanal 150 g", "Cheddar", "Picles artesanal", "Cebola roxa", "Bacon", "Molho Secret"],
    priceCents: 2999,
  },
  {
    category: "new-burgers",
    slug: "baconix",
    name: "Baconix",
    description: "Burger artesanal de 150 g, cheddar, bacon, cebola crispy e ifomenese de alho com ervas.",
    ingredients: ["Burger artesanal 150 g", "Cheddar", "Bacon", "Cebola crispy", "ifomenese de alho com ervas"],
    priceCents: 3050,
  },
  {
    category: "new-burgers",
    slug: "golden-egg",
    name: "Golden Egg",
    description: "Brioche, burger artesanal de 150 g, cheddar, ovo, bacon e ifomenese caseira.",
    ingredients: ["Brioche", "Burger artesanal 150 g", "Cheddar", "Ovo", "Bacon", "ifomenese caseira"],
    priceCents: 3099,
  },

  // iFOME ORIGINALS — nomes e preços do briefing; descrições a copiar do cardápio oficial
  { category: "originals", slug: "smash-burger-original", name: "Smash Burger Original", description: "", ingredients: [], priceCents: 2499, needsReview: true },
  { category: "originals", slug: "cheesy-doritos", name: "Cheesy Doritos", description: "", ingredients: [], priceCents: 2999, needsReview: true },
  { category: "originals", slug: "smash-burger-duplo", name: "Smash Burger Duplo", description: "", ingredients: [], priceCents: 3499, needsReview: true },
  { category: "originals", slug: "smash-egg-duplo", name: "Smash Egg Duplo", description: "", ingredients: [], priceCents: 3799, needsReview: true },
  { category: "originals", slug: "x-gourmet", name: "X-Gourmet", description: "", ingredients: [], priceCents: 3799, needsReview: true },
  { category: "originals", slug: "smash-burger-triplo", name: "Smash Burger Triplo", description: "", ingredients: [], priceCents: 3899, needsReview: true },
  { category: "originals", slug: "x-gourmet-duplo", name: "X-Gourmet Duplo", description: "", ingredients: [], priceCents: 4399, needsReview: true },

  // COMBOS — composição e preço a confirmar com o proprietário
  { category: "combos", slug: "ifome-case-one", name: "iFome Case One", description: "", ingredients: [], priceCents: null, kind: "combo", needsReview: true },
  { category: "combos", slug: "ifome-case-duo", name: "iFome Case Duo", description: "", ingredients: [], priceCents: null, kind: "combo", needsReview: true },
  {
    category: "combos",
    slug: "combo-dois-burgers",
    name: "Combo de dois burgers",
    description: "",
    ingredients: [],
    priceCents: null,
    kind: "combo",
    pricingMode: "fixed",
    comboSlots: [
      { label: "Primeiro burger", categories: ["new-burgers", "originals"] },
      { label: "Segundo burger", categories: ["new-burgers", "originals"] },
    ],
    needsReview: true,
  },
  {
    category: "combos",
    slug: "monte-seu-combo",
    name: "Monte seu combo",
    description: "Burger, batata e refrigerante à sua escolha.",
    ingredients: [],
    priceCents: 0,
    kind: "combo",
    pricingMode: "sum",
    comboSlots: [
      { label: "Burger", categories: ["new-burgers", "originals"] },
      { label: "Batata", categories: ["batatas"] },
      { label: "Refrigerante", categories: ["bebidas"] },
    ],
  },

  // PRODUTO ESPECIAL
  {
    category: "piscina-de-cheddar",
    slug: "piscina-de-cheddar-na-barca",
    name: "Piscina de Cheddar na Barca",
    description: "",
    ingredients: [],
    priceCents: null,
    needsReview: true,
    featured: true,
  },

  // MONTE O SEU — preço formado pelas escolhas (adicionais configurados no painel)
  {
    category: "monte-o-seu",
    slug: "monte-seu-burger",
    name: "Monte seu burger",
    description: "Escolha pão, carne, queijos, complementos e molho.",
    ingredients: [],
    priceCents: 0,
    kind: "build",
    pricingMode: "sum",
  },
];

// Grupos de personalização. Os nomes vêm dos ingredientes já confirmados no cardápio.
// Os preços adicionais NÃO foram informados: as opções entram desativadas e
// só aparecem no site depois que o proprietário define o preço no painel.
export type SeedGroup = {
  key: string;
  name: string;
  minSelect: number;
  maxSelect: number;
  allowQty: boolean;
  options: string[];
  attachTo: string[]; // slugs de produtos
};

const burgerSlugs = [
  "flamor", "smoke-rush", "secret-crown", "baconix", "golden-egg",
  "smash-burger-original", "cheesy-doritos", "smash-burger-duplo", "smash-egg-duplo",
  "x-gourmet", "smash-burger-triplo", "x-gourmet-duplo",
];

export const seedGroups: SeedGroup[] = [
  { key: "pao", name: "Pão", minSelect: 1, maxSelect: 1, allowQty: false, options: ["Brioche"], attachTo: ["monte-seu-burger"] },
  { key: "carne", name: "Carne", minSelect: 1, maxSelect: 3, allowQty: true, options: ["Burger artesanal 150 g"], attachTo: ["monte-seu-burger"] },
  { key: "queijos", name: "Queijos", minSelect: 0, maxSelect: 3, allowQty: true, options: ["Cheddar"], attachTo: ["monte-seu-burger"] },
  {
    key: "complementos",
    name: "Complementos",
    minSelect: 0,
    maxSelect: 8,
    allowQty: true,
    options: ["Bacon", "Ovo", "Cebola caramelizada", "Cebola crispy", "Cebola roxa", "Picles artesanal", "Alface", "Tomate"],
    attachTo: ["monte-seu-burger"],
  },
  {
    key: "molhos",
    name: "Molhos",
    minSelect: 0,
    maxSelect: 2,
    allowQty: false,
    options: ["ifomenese Original", "ifomenese Smoke", "ifomenese de alho com ervas", "ifomenese caseira", "Molho Secret", "Ketchup"],
    attachTo: ["monte-seu-burger"],
  },
  {
    key: "adicionais",
    name: "Adicionais",
    minSelect: 0,
    maxSelect: 6,
    allowQty: true,
    options: ["Burger artesanal 150 g extra", "Cheddar extra", "Bacon extra", "Ovo extra"],
    attachTo: burgerSlugs,
  },
  // Opções de batata: cadastrar pelo painel conforme a plataforma oficial.
  { key: "batata", name: "Batata", minSelect: 0, maxSelect: 1, allowQty: false, options: [], attachTo: ["monte-seu-burger"] },
];
