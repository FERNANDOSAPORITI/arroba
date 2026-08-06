import type { Ingredient, RecipeItem } from "./inventory-types";

/** Costo de un ítem de receta: cantidad × (1 + merma%) × costo del ingrediente. */
export function recipeItemCost(item: RecipeItem, ingredient?: Ingredient | null): number {
  const ing = ingredient ?? item.ingredients;
  if (!ing) return 0;
  const qtyConMerma = item.quantity * (1 + (item.waste_pct || 0) / 100);
  return qtyConMerma * ing.cost;
}

/** Costo total de ingredientes de una receta. */
export function recipeIngredientCost(
  items: RecipeItem[],
  ingredientsById?: Record<string, Ingredient>,
): number {
  return items.reduce(
    (acc, it) => acc + recipeItemCost(it, ingredientsById?.[it.ingredient_id]),
    0,
  );
}

/** Costo por unidad producida = costo de ingredientes / rinde. */
export function costPerUnit(ingredientCost: number, yieldQty: number): number {
  if (!yieldQty || yieldQty <= 0) return 0;
  return ingredientCost / yieldQty;
}

/** Redondea al múltiplo indicado (ej. 50 -> $..50/$..00). */
export function roundTo(value: number, step: number): number {
  if (!step || step <= 0) return Math.round(value);
  return Math.round(value / step) * step;
}

/** Precio sugerido por método food-cost: costo / (food_cost% / 100). */
export function suggestedPrice(
  unitCost: number,
  targetFoodCostPct: number,
  step = 0,
): number {
  if (!targetFoodCostPct || targetFoodCostPct <= 0) return 0;
  const raw = unitCost / (targetFoodCostPct / 100);
  return step ? roundTo(raw, step) : Math.round(raw);
}

/** Food-cost % real para un precio dado. */
export function foodCostPctFor(unitCost: number, price: number): number {
  if (!price || price <= 0) return 0;
  return (unitCost / price) * 100;
}

/** Margen bruto por unidad (precio - costo). */
export function marginPerUnit(unitCost: number, price: number): number {
  return price - unitCost;
}
