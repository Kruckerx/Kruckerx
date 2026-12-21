// Cardápio oficial (fonte: pedido.brendi.com.br/ifomepremiumburger), conferido pelo proprietário.
// Preços em centavos. Itens "em falta" entram indisponíveis (administráveis pelo painel).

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
  { slug: "monte-o-seu", name: "Monte o seu", description: "", section: "build" },
  { slug: "batatas", name: "Batatas", description: "", section: "sides" },
  { slug: "bebidas", name: "Bebidas", description: "", section: "drinks" },
];

export type SeedProduct = {
  category: string;
  slug: string;
  name: string;
  description: string;
  ingredients?: string[];
  priceCents: number | null;
  kind?: "item" | "combo" | "build";
  pricingMode?: "fixed" | "sum";
  comboSlots?: { label: string; categories: string[] }[];
  needsReview?: boolean;
  featured?: boolean;
  available?: boolean;
};

/** "Pão brioche, burger 150g, cebola e tomate" → ["Pão brioche", "Burger 150g", "Cebola", "Tomate"] */
export function splitIngredients(desc: string): string[] {
  return desc
    .replace(/\.$/, "")
    .split(/,\s*/)
    .flatMap((part) => part.split(/\s+e\s+/))
    .map((s) => s.trim().replace(/^(com|a|o)\s+/i, ""))
    .filter(Boolean)
    .map((s) => s[0].toUpperCase() + s.slice(1));
}

const burger = (slug: string, name: string, priceCents: number, description: string, category = "new-burgers", available = true): SeedProduct => ({
  category, slug, name, priceCents, description, ingredients: splitIngredients(description), available,
});

export const seedProducts: SeedProduct[] = [
  burger("flamor", "Flamor", 2799, "Pão brioche selado na manteiga, burger artesanal 150g, queijo derretido, picles crocante, alface fresca, cebola e tomate, com ketchup e a clássica ifomenese Original."),
  burger("smoke-rush", "Smoke Rush", 2950, "Pão brioche selado na manteiga, burger artesanal de 150g, cheddar derretido, cebola caramelizada, bacon crocante e ifomenese Smoke."),
  burger("secret-crown", "Secret Crown", 2999, "Burger artesanal 150g, cheddar derretido, picles artesanal, cebola roxa, bacon crocante e molho ifome Secret."),
  burger("baconix", "Baconix", 3050, "Burger artesanal 150g, cheddar cremoso, bacon crocante, cebola crispy e ifomenese de alho com ervas."),
  burger("golden-egg", "Golden Egg", 3099, "Pão brioche selado na manteiga, burger artesanal 150g, cheddar derretido, ovo, bacon crocante e ifomenese caseira."),

  burger("smash-burger-original", "Smash Burger Original", 2499, "Pão de brioche, 1 smash burger de 100g, 1 fatia de cheddar, 1 fatia de queijo e maionese verde da casa.", "originals"),
  burger("cheesy-doritos", "Cheesy Doritos", 2999, "Pão de brioche, burger artesanal 180g, creme de cheddar, Doritos, bacon em cubos e maionese de alho.", "originals"),
  burger("smash-burger-duplo", "Smash Burger Duplo", 3499, "Pão de brioche, 2 smash burgers de 100g cada, 2 fatias de cheddar, 2 fatias de queijo, cebola caramelizada e maionese verde da casa.", "originals"),
  burger("smash-egg-duplo", "Smash Egg Duplo", 3799, "Pão de brioche selado na manteiga, 2 smash burgers de 120g, 2 ovos fritos, bacon fatiado, 2 fatias de cheddar, 2 fatias de mussarela, tomate em rodelas e maionese verde da casa.", "originals"),
  burger("x-gourmet", "X-Gourmet", 3799, "Pão de brioche, burger gourmet 180g, 1 fatia de cheddar, 1 fatia de queijo, cebola caramelizada, bacon, maionese de barbecue, alface e tomate.", "originals"),
  burger("smash-burger-triplo", "Smash Burger Triplo", 3899, "Pão de brioche, 3 smash burgers de 100g cada, 3 fatias de cheddar, 3 fatias de queijo, cebola caramelizada e maionese verde da casa.", "originals"),
  burger("x-gourmet-duplo", "X-Gourmet Duplo", 4399, "Pão de brioche, 2 burgers gourmet de 180g cada, 2 fatias de cheddar, 2 fatias de queijo, bacon, tomate, picles e maionese de barbecue.", "originals"),
  // Em falta no cardápio consultado
  burger("chicken-melt", "Chicken Melt", 2699, "Pão de brioche, burger de chicken 100g, 1 fatia de cheddar, 1 fatia de queijo, bacon, alface, tomate e maionese rosé.", "originals", false),
  burger("salad-crunch", "Salad Crunch", 2999, "Pão de brioche, burger de 150g, queijo, alface, tomate, cebola roxa e maionese artesanal de alho.", "originals", false),
  burger("smash-egg", "Smash Egg", 3099, "Pão de brioche selado na manteiga, smash burger 150g, 1 ovo, 1 fatia de cheddar, 1 fatia de mussarela, picles, tomate e creme de parmesão.", "originals", false),
  burger("jalapeno-smash", "Jalapeño Smash", 3199, "Pão de brioche, burger 150g, pimenta jalapeño, 1 fatia de queijo, 1 fatia de cheddar, bacon e molho Tasty.", "originals", false),
  burger("cheese-crispy", "Cheese Crispy", 3699, "Pão de brioche, burger 180g, queijo, cheddar, cebola crispy, bacon e maionese de parmesão.", "originals", false),

  { category: "combos", slug: "ifome-case-one", name: "iFome Case One", priceCents: 4799, kind: "combo", featured: true,
    description: "1 Smash Burger, batata frita de 300g com farofa de bacon e cheddar, acompanhada de Coca-Cola selecionada à parte." },
  { category: "combos", slug: "ifome-case-duo", name: "iFome Case Duo", priceCents: 6899, kind: "combo",
    description: "2 Smash Burgers, batata frita de 300g com farofa de bacon e cheddar cremoso, acompanhada de Coca-Cola selecionada à parte." },
  { category: "combos", slug: "combo-dois-burgers", name: "Combo: 2 Burgers iFome", priceCents: 0, kind: "combo", pricingMode: "sum",
    description: "Escolha 2 hambúrgueres favoritos entre os New Burgers." },
  { category: "combos", slug: "monte-seu-combo", name: "Monte seu Combo", priceCents: 0, kind: "combo", pricingMode: "sum", needsReview: true,
    description: "Burger, batata e refri à sua escolha.",
    comboSlots: [
      { label: "Burger", categories: ["new-burgers", "originals"] },
      { label: "Batata", categories: ["batatas"] },
      { label: "Refri", categories: ["bebidas"] },
    ] },
  { category: "combos", slug: "pack-one", name: "Pack One", priceCents: 4799, kind: "combo", available: false,
    description: "Smash Burger, batata frita de 300g com farofa de bacon e cheddar e Coca-Cola 350ml." },

  { category: "piscina-de-cheddar", slug: "mini-barca", name: "Mini Barca", priceCents: 5990, featured: true,
    description: "1 burger artesanal cortado ao meio, mergulhado em cheddar cremoso, acompanhado de batata frita com calabresa picada, maionese, ketchup e finalizado com queijo." },
  { category: "piscina-de-cheddar", slug: "barca", name: "Barca", priceCents: 7990,
    description: "2 burgers artesanais cortados ao meio, mergulhados em cheddar cremoso, acompanhados de batata frita com calabresa picada, maionese, ketchup e finalizados com queijo." },
  { category: "piscina-de-cheddar", slug: "navio", name: "Navio", priceCents: 10550,
    description: "3 burgers artesanais mergulhados em cheddar cremoso, acompanhados de batata frita carregada com calabresa picada, maionese, ketchup, queijo e nuggets. Serve 3 pessoas." },

  { category: "monte-o-seu", slug: "monte-seu-burger", name: "Monte seu Burger", priceCents: 2150, kind: "build", pricingMode: "sum",
    description: "Escolha pão, burger, queijos, molhos e complementos." },
  { category: "monte-o-seu", slug: "monte-sua-batata", name: "Monte sua Batata", priceCents: 2750, kind: "build", pricingMode: "sum",
    description: "Porção de batata frita de 400g com os ingredientes e molhos que você escolher." },

  { category: "batatas", slug: "batatas-palito", name: "Batatas Palito", priceCents: 1700, description: "" },

  { category: "bebidas", slug: "coca-cola-lata", name: "Refrigerante Coca-Cola lata 350ml", priceCents: 800, description: "" },
  { category: "bebidas", slug: "coca-cola-zero-lata", name: "Coca-Cola Zero lata 350ml", priceCents: 780, description: "" },
  { category: "bebidas", slug: "fanta-laranja-lata", name: "Fanta Laranja lata 220ml", priceCents: 500, description: "" },
];

export type SeedGroup = {
  key: string;
  name: string;
  minSelect: number;
  maxSelect: number;
  allowQty: boolean;
  options: [string, number][]; // [nome, centavos]
  attachTo: string[];
};

const drinks: [string, number][] = [["Fanta Laranja 220ml", 500], ["Coca-Cola Zero lata 350ml", 700], ["Coca-Cola Original 350ml", 700]];
const napkins: [string, number][] = [["Sim, por favor", 20], ["Não, obrigado", 0]];

export const seedGroups: SeedGroup[] = [
  // Combo: 2 Burgers iFome — valores na composição do combo
  { key: "combo2", name: "Escolha 2 burgers", minSelect: 2, maxSelect: 2, allowQty: true,
    options: [["Flamor", 2650], ["Smoke Rush", 2750], ["Secret Crown", 2799], ["Baconix", 2850], ["Golden Egg", 2999]], attachTo: ["combo-dois-burgers"] },

  // Monte seu Burger
  { key: "paes", name: "Pães", minSelect: 1, maxSelect: 4, allowQty: true,
    options: [["Pão de Brioche pincelado com parmesão", 750], ["Pão de Brioche pincelado", 600]], attachTo: ["monte-seu-burger"] },
  { key: "burgers", name: "Burgers", minSelect: 1, maxSelect: 3, allowQty: true,
    options: [["Burger com bacon 180g", 1350], ["Burger artesanal 180g", 1200], ["Burger artesanal 120g", 900]], attachTo: ["monte-seu-burger"] },
  { key: "queijos", name: "Queijos", minSelect: 0, maxSelect: 3, allowQty: true,
    options: [["Queijo cheddar", 400], ["Queijo parmesão", 320], ["Mussarela", 350], ["Creme de cheddar", 300]], attachTo: ["monte-seu-burger"] },
  { key: "molhos", name: "Molhos", minSelect: 0, maxSelect: 3, allowQty: true,
    options: [["Maionese verde da casa", 350], ["Maionese de parmesão", 380], ["Maionese de alho", 300], ["Molho rosé", 280], ["Barbecue", 250], ["Billy Jack Tasty (sabor grelhado)", 200], ["Maionese da casa", 200]],
    attachTo: ["monte-seu-burger"] },
  { key: "complementos", name: "Complementos", minSelect: 0, maxSelect: 3, allowQty: true,
    options: [["Bacon picado", 500], ["Cebola caramelizada", 400], ["Calabresa picada", 350], ["Doritos", 320], ["Picles", 280], ["Cebola crispy", 300], ["Cebola roxa", 220], ["Alface", 230], ["Ovo frito", 200], ["Cebola", 180]],
    attachTo: ["monte-seu-burger"] },
  { key: "saches", name: "Sachês", minSelect: 1, maxSelect: 1, allowQty: false,
    options: [["Só ketchup", 0], ["Só maionese", 0], ["Ketchup e maionese", 0], ["Não desejo sachês", 0]], attachTo: ["monte-seu-burger"] },
  { key: "guardanapos-burger", name: "Guardanapos", minSelect: 0, maxSelect: 1, allowQty: false, options: napkins, attachTo: ["monte-seu-burger"] },
  { key: "bebidas-burger", name: "Bebidas", minSelect: 0, maxSelect: 3, allowQty: true, options: drinks, attachTo: ["monte-seu-burger"] },

  // Monte sua Batata
  { key: "ingredientes-batata", name: "Ingredientes", minSelect: 0, maxSelect: 2, allowQty: false,
    options: [["Catchup", 150], ["Mostarda", 150], ["Maionese", 199], ["Calabresa picada", 360], ["Bacon picado", 399], ["Queijo parmesão ralado", 440], ["Mussarela", 450], ["Cheddar", 499]],
    attachTo: ["monte-sua-batata"] },
  { key: "molhos-batata", name: "Molhos à parte", minSelect: 0, maxSelect: 5, allowQty: true,
    options: [["Maionese verde", 350], ["Molho de alho", 350], ["Mostarda com mel", 350], ["Maionese de bacon", 350], ["Molho de barbecue", 350], ["Maionese de parmesão", 350], ["Maionese picante", 350], ["Molho rosé", 350]],
    attachTo: ["monte-sua-batata"] },
  { key: "bebidas-batata", name: "Bebidas", minSelect: 0, maxSelect: 3, allowQty: true, options: drinks, attachTo: ["monte-sua-batata"] },
  { key: "guardanapos-batata", name: "Guardanapos", minSelect: 0, maxSelect: 1, allowQty: false, options: napkins, attachTo: ["monte-sua-batata"] },
  { key: "palito", name: "Palito de dente", minSelect: 1, maxSelect: 1, allowQty: false,
    options: [["Com certeza", 0], ["Agradeço, não!", 0]], attachTo: ["monte-sua-batata"] },
];

/** Fotos oficiais (originais do cardápio Brendi) em public/fotos/<slug>.webp|png */
export const seedPhotos = new Set<string>(["baconix", "barca", "batatas-palito", "cheese-crispy", "cheesy-doritos", "chicken-melt", "coca-cola-lata", "coca-cola-zero-lata", "combo-dois-burgers", "fanta-laranja-lata", "flamor", "golden-egg", "ifome-case-duo", "ifome-case-one", "jalapeno-smash", "mini-barca", "monte-seu-burger", "monte-seu-combo", "monte-sua-batata", "navio", "pack-one", "salad-crunch", "secret-crown", "smash-burger-duplo", "smash-burger-original", "smash-burger-triplo", "smash-egg", "smash-egg-duplo", "smoke-rush", "x-gourmet", "x-gourmet-duplo"]);

/** Lanches com fundo transparente (PNG). */
export const seedPngPhotos = new Set<string>(["cheese-crispy", "cheesy-doritos", "chicken-melt", "coca-cola-zero-lata", "combo-dois-burgers", "fanta-laranja-lata", "jalapeno-smash", "monte-seu-combo", "salad-crunch", "smash-burger-duplo", "smash-burger-original", "smash-burger-triplo", "smash-egg", "smash-egg-duplo", "x-gourmet", "x-gourmet-duplo"]);

export const MENU_VERSION = "5";
export const seedSettings: Record<string, string> = {
  min_order_cents: "2600",
  address: "Bairro do Engenho, Itatiba",
  delivery_eta: "45 min a 1h15",
};
