export type Unit = "g" | "kg" | "ml" | "l" | "unidad" | "docena";

export const UNITS: Unit[] = ["g", "kg", "ml", "l", "unidad", "docena"];

export type Supplier = {
  id: string;
  name: string;
  contact: string | null;
  phone: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
};

export type Ingredient = {
  id: string;
  name: string;
  unit: Unit;
  current_stock: number;
  min_stock: number;
  cost: number; // costo por 'unit'
  supplier_id: string | null;
  is_active: boolean;
  created_at: string;
  suppliers?: { name: string } | null;
};

export type StockMovementType = "compra" | "ajuste" | "merma" | "produccion" | "venta";

export type StockMovement = {
  id: string;
  ingredient_id: string;
  type: StockMovementType;
  quantity: number;
  reason: string | null;
  created_at: string;
};

export type RecipeItem = {
  id: string;
  recipe_id: string;
  ingredient_id: string;
  quantity: number;
  waste_pct: number;
  ingredients?: Ingredient | null;
};

export type Recipe = {
  id: string;
  name: string;
  product_id: string | null;
  yield_qty: number;
  yield_unit: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  recipe_items?: RecipeItem[];
};

export type PricingConfig = {
  id: number;
  target_food_cost_pct: number;
  round_to: number;
};

export const EXPENSE_CATEGORIES = [
  "insumos",
  "alquiler",
  "servicios",
  "sueldos",
  "packaging",
  "marketing",
  "otros",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type Expense = {
  id: string;
  category: ExpenseCategory;
  amount: number;
  expense_date: string;
  description: string | null;
  payment_method: string | null;
  created_at: string;
};
