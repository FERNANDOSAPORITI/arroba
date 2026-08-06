/* ============================================================
   Catálogo de Arroba — Empanadas caseras (Bariloche)
   Menú real. Editá precios/sabores/descripciones acá.
   (Más adelante esto se carga desde la base de datos sin tocar código.)

   FOTOS: subí los archivos a /public/productos/ con el nombre que figura en
   "image". Si una foto no está, se muestra un placeholder de marca (no rompe).
   ============================================================ */

export type ModifierOption = {
  id: string;
  name: string;
  priceDelta: number;
  soldOut?: boolean;
};

export type ModifierGroup = {
  id: string;
  name: string;
  type: "single" | "multi";
  required?: boolean;
  min?: number;
  max?: number;
  helper?: string;
  options: ModifierOption[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  order: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  description: string;
  longDescription?: string;
  price: number;
  unitLabel?: string;
  image?: string;
  tags?: string[];
  modifierGroupIds?: string[];
  featured?: boolean;
  soldOut?: boolean;
};

/* ----------------------- Grupos de modificadores ----------------------- */

const COMBO_HELPER =
  "Elegí los gustos. Si querés repetir alguno o ajustar cantidades, lo coordinamos por WhatsApp.";

export const modifierGroups: Record<string, ModifierGroup> = {
  gustosClasicos: {
    id: "gustosClasicos",
    name: "Elegí tus gustos clásicos",
    type: "multi",
    required: true,
    min: 1,
    max: 6,
    helper: COMBO_HELPER,
    options: [
      { id: "pollo", name: "Pollo", priceDelta: 0 },
      { id: "jamon-queso", name: "Jamón y queso", priceDelta: 0 },
      { id: "humita", name: "Humita", priceDelta: 0 },
      { id: "caprese", name: "Caprese", priceDelta: 0 },
      { id: "verdura", name: "Verdura", priceDelta: 0 },
      { id: "carne-suave", name: "Carne suave", priceDelta: 0 },
    ],
  },
  gustosEspeciales: {
    id: "gustosEspeciales",
    name: "Elegí tus gustos especiales",
    type: "multi",
    required: true,
    min: 1,
    max: 5,
    helper: COMBO_HELPER,
    options: [
      { id: "vacio-provoleta", name: "Vacío con provoleta", priceDelta: 0 },
      { id: "cordero", name: "Cordero patagónico", priceDelta: 0 },
      { id: "cheeseburger", name: "Cheeseburger", priceDelta: 0 },
      { id: "bondiola", name: "Bondiola braseada con muzza", priceDelta: 0 },
      { id: "tucumana", name: "Tucumana", priceDelta: 0 },
    ],
  },
};

/* ----------------------------- Categorías ----------------------------- */

export const categories: Category[] = [
  { id: "especiales", name: "Especiales", slug: "especiales", tagline: "Nuestras recetas de autor.", order: 1 },
  { id: "clasicas", name: "Clásicas", slug: "clasicas", tagline: "Las de siempre, bien hechas.", order: 2 },
  { id: "combos", name: "Combos & Docenas", slug: "combos", tagline: "La mejor relación precio-cantidad.", order: 3 },
];

/* ------------------------------ Productos ------------------------------ */

export const products: Product[] = [
  // ----------------- ESPECIALES ($3.000) -----------------
  {
    id: "p-vacio-provoleta",
    slug: "vacio-con-provoleta",
    name: "Vacío con provoleta",
    categoryId: "especiales",
    description: "Vacío, provoleta, morrón rojo, morrón verde, cebolla y ajo.",
    price: 3000,
    unitLabel: "c/u",
    image: "/productos/vacio-con-provoleta.jpg",
    tags: ["Especial"],
    featured: true,
  },
  {
    id: "p-cheeseburger",
    slug: "cheeseburger",
    name: "Cheeseburger",
    categoryId: "especiales",
    description: "Carne de res especial, cebolla caramelizada y queso cheddar.",
    longDescription:
      "Como tu hamburguesa favorita, pero en empanada: carne especial, cebolla caramelizada y cheddar que se estira.",
    price: 3000,
    unitLabel: "c/u",
    image: "/productos/cheeseburger.jpg",
    tags: ["Especial"],
    featured: true,
  },
  {
    id: "p-cordero",
    slug: "cordero-patagonico",
    name: "Cordero patagónico",
    categoryId: "especiales",
    description: "Cordero, perejil, cebolla de verdeo, puerro, zanahoria, morrones y cebolla.",
    longDescription:
      "El sabor de la Patagonia: cordero cocido a fuego lento con verduras y hierbas frescas.",
    price: 3000,
    unitLabel: "c/u",
    tags: ["Especial", "Patagónico"],
    featured: true,
  },
  {
    id: "p-bondiola",
    slug: "bondiola-braseada-con-muzza",
    name: "Bondiola braseada con muzza",
    categoryId: "especiales",
    description: "Bondiola braseada, muzzarella, cebolla caramelizada y miel.",
    price: 3000,
    unitLabel: "c/u",
    tags: ["Especial"],
  },
  {
    id: "p-tucumana",
    slug: "empanada-tucumana",
    name: "Tucumana",
    categoryId: "especiales",
    description: "Matambre de res, morrones, cebolla, huevo, aceitunas verdes y cebolla de verdeo.",
    price: 3000,
    unitLabel: "c/u",
    image: "/productos/tucumana.jpg",
    tags: ["Especial", "Estrella"],
    featured: true,
  },

  // ----------------- CLÁSICAS ($2.500) -----------------
  {
    id: "p-pollo",
    slug: "pollo",
    name: "Pollo",
    categoryId: "clasicas",
    description: "Pollo, zanahoria, morrón rojo, morrón verde, cebolla de verdeo y cebolla.",
    price: 2500,
    unitLabel: "c/u",
    image: "/productos/pollo.jpg",
    tags: ["Clásica"],
    featured: true,
  },
  {
    id: "p-jamon-queso",
    slug: "jamon-y-queso",
    name: "Jamón y queso",
    categoryId: "clasicas",
    description: "Jamón cocido y queso mozzarella.",
    price: 2500,
    unitLabel: "c/u",
    tags: ["Clásica"],
  },
  {
    id: "p-humita",
    slug: "humita",
    name: "Humita",
    categoryId: "clasicas",
    description: "Choclo, salsa blanca, morrón, muzzarella, cebolla y albahaca.",
    price: 2500,
    unitLabel: "c/u",
    image: "/productos/humita.jpg",
    tags: ["Veggie"],
    featured: true,
  },
  {
    id: "p-caprese",
    slug: "caprese",
    name: "Caprese",
    categoryId: "clasicas",
    description: "Mozzarella, tomates en cubos y albahaca.",
    price: 2500,
    unitLabel: "c/u",
    tags: ["Veggie"],
  },
  {
    id: "p-verdura",
    slug: "verdura",
    name: "Verdura",
    categoryId: "clasicas",
    description: "Espinaca, ricota, muzzarella, morrón y cebolla.",
    price: 2500,
    unitLabel: "c/u",
    tags: ["Veggie"],
  },
  {
    id: "p-carne-suave",
    slug: "carne-suave",
    name: "Carne suave",
    categoryId: "clasicas",
    description: "Carne picada especial, cebolla, huevo y aceitunas verdes.",
    price: 2500,
    unitLabel: "c/u",
    image: "/productos/carne-suave.jpg",
    tags: ["Clásica", "Nuevo"],
    featured: true,
  },

  // ----------------- COMBOS & DOCENAS -----------------
  {
    id: "p-media-clasica",
    slug: "media-docena-clasica",
    name: "Media docena clásica + salsa",
    categoryId: "combos",
    description: "6 empanadas clásicas a elección + 1 salsa.",
    price: 14800,
    unitLabel: "½ docena (6u)",
    image: "/productos/combo.jpg",
    tags: ["Combo"],
    modifierGroupIds: ["gustosClasicos"],
  },
  {
    id: "p-media-especial",
    slug: "media-docena-especial",
    name: "Media docena especial + salsa",
    categoryId: "combos",
    description: "6 empanadas especiales a elección + salsa.",
    price: 17600,
    unitLabel: "½ docena (6u)",
    image: "/productos/combo.jpg",
    tags: ["Combo"],
    modifierGroupIds: ["gustosEspeciales"],
  },
  {
    id: "p-docena-clasica",
    slug: "docena-clasica",
    name: "Docena clásica + salsa",
    categoryId: "combos",
    description: "12 empanadas clásicas a elección + salsa.",
    price: 22800,
    unitLabel: "docena (12u)",
    image: "/productos/combo.jpg",
    tags: ["Combo"],
    modifierGroupIds: ["gustosClasicos"],
    featured: true,
  },
  {
    id: "p-docena-especial",
    slug: "docena-especial",
    name: "Docena especial + salsa",
    categoryId: "combos",
    description: "12 empanadas especiales a elección + salsa.",
    price: 30200,
    unitLabel: "docena (12u)",
    image: "/productos/combo.jpg",
    tags: ["Combo"],
    modifierGroupIds: ["gustosEspeciales"],
  },
  {
    id: "p-docena-mixta",
    slug: "docena-mixta",
    name: "Docena mixta + salsa",
    categoryId: "combos",
    description: "6 clásicas + 6 especiales a elección + salsa. La más pedida.",
    price: 25800,
    unitLabel: "docena (12u)",
    image: "/productos/combo.jpg",
    tags: ["Combo", "Estrella"],
    modifierGroupIds: ["gustosClasicos", "gustosEspeciales"],
    featured: true,
  },
];

/* ----------------------------- Helpers ----------------------------- */

export const categoriesSorted = [...categories].sort((a, b) => a.order - b.order);

export function getCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(categoryId: string): Product[] {
  return products.filter((p) => p.categoryId === categoryId);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

export function getModifierGroupsForProduct(product: Product): ModifierGroup[] {
  return (product.modifierGroupIds ?? [])
    .map((id) => modifierGroups[id])
    .filter((g): g is ModifierGroup => Boolean(g));
}
