"use client";

import { getSupabaseBrowser } from "@/lib/supabase/browser";
import type {
  Ingredient,
  PricingConfig,
  Recipe,
  RecipeItem,
  StockMovementType,
  Supplier,
} from "@/lib/inventory-types";

const num = (v: unknown): number => Number(v ?? 0) || 0;

function mapIngredient(r: Record<string, unknown>): Ingredient {
  return {
    ...(r as Ingredient),
    current_stock: num(r.current_stock),
    min_stock: num(r.min_stock),
    cost: num(r.cost),
  };
}

function mapRecipe(r: Record<string, unknown>): Recipe {
  const items = ((r.recipe_items as Record<string, unknown>[]) ?? []).map((it) => ({
    ...(it as RecipeItem),
    quantity: num(it.quantity),
    waste_pct: num(it.waste_pct),
    ingredients: it.ingredients ? mapIngredient(it.ingredients as Record<string, unknown>) : null,
  }));
  return {
    ...(r as Recipe),
    yield_qty: num(r.yield_qty),
    recipe_items: items,
  };
}

/* ----------------------------- Ingredientes ----------------------------- */

export async function listIngredients(): Promise<Ingredient[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("ingredients")
    .select("*, suppliers(name)")
    .eq("is_active", true)
    .order("name");
  if (error) {
    console.error("listIngredients", error);
    return [];
  }
  return (data ?? []).map((r) => mapIngredient(r as Record<string, unknown>));
}

export async function createIngredient(input: {
  name: string;
  unit: string;
  cost: number;
  current_stock: number;
  min_stock: number;
  supplier_id?: string | null;
}): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("ingredients").insert(input);
  if (error) console.error("createIngredient", error);
  return !error;
}

export async function updateIngredient(
  id: string,
  patch: Partial<Pick<Ingredient, "name" | "unit" | "cost" | "min_stock" | "supplier_id">>,
): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("ingredients").update(patch).eq("id", id);
  if (error) console.error("updateIngredient", error);
  return !error;
}

export async function deactivateIngredient(id: string): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("ingredients").update({ is_active: false }).eq("id", id);
  if (error) console.error("deactivateIngredient", error);
  return !error;
}

/* -------------------- Stock: compras y ajustes -------------------- */

/** Registra una compra: suma stock, actualiza costo promedio y deja movimiento. */
export async function registerPurchase(
  ingredient: Ingredient,
  qty: number,
  unitCost: number,
): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb || qty <= 0) return false;
  const prevStock = ingredient.current_stock;
  const newStock = prevStock + qty;
  // costo promedio ponderado
  const newCost =
    newStock > 0
      ? (prevStock * ingredient.cost + qty * unitCost) / newStock
      : unitCost;

  const { error: e1 } = await sb
    .from("ingredients")
    .update({ current_stock: newStock, cost: newCost })
    .eq("id", ingredient.id);
  if (e1) {
    console.error("registerPurchase/update", e1);
    return false;
  }
  await sb.from("stock_movements").insert({
    ingredient_id: ingredient.id,
    type: "compra" satisfies StockMovementType,
    quantity: qty,
    reason: `Compra a ${unitCost}/${ingredient.unit}`,
  });
  return true;
}

/** Ajuste manual de stock (delta con signo). */
export async function adjustStock(
  ingredient: Ingredient,
  delta: number,
  reason: string,
  type: StockMovementType = "ajuste",
): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb || delta === 0) return false;
  const newStock = ingredient.current_stock + delta;
  const { error } = await sb
    .from("ingredients")
    .update({ current_stock: newStock })
    .eq("id", ingredient.id);
  if (error) {
    console.error("adjustStock", error);
    return false;
  }
  await sb.from("stock_movements").insert({
    ingredient_id: ingredient.id,
    type,
    quantity: delta,
    reason: reason || null,
  });
  return true;
}

/* ----------------------------- Proveedores ----------------------------- */

export async function listSuppliers(): Promise<Supplier[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("suppliers")
    .select("*")
    .eq("is_active", true)
    .order("name");
  if (error) {
    console.error("listSuppliers", error);
    return [];
  }
  return (data ?? []) as Supplier[];
}

export async function createSupplier(input: {
  name: string;
  phone?: string | null;
  contact?: string | null;
  notes?: string | null;
}): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("suppliers").insert(input);
  if (error) console.error("createSupplier", error);
  return !error;
}

export async function deactivateSupplier(id: string): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("suppliers").update({ is_active: false }).eq("id", id);
  if (error) console.error("deactivateSupplier", error);
  return !error;
}

/* ------------------------------ Recetas ------------------------------ */

export async function listRecipes(): Promise<Recipe[]> {
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  const { data, error } = await sb
    .from("recipes")
    .select("*, recipe_items(*, ingredients(*))")
    .order("name");
  if (error) {
    console.error("listRecipes", error);
    return [];
  }
  return (data ?? []).map((r) => mapRecipe(r as Record<string, unknown>));
}

export async function createRecipe(input: {
  name: string;
  product_id?: string | null;
  yield_qty: number;
  yield_unit: string;
}): Promise<string | null> {
  const sb = getSupabaseBrowser();
  if (!sb) return null;
  const { data, error } = await sb.from("recipes").insert(input).select("id").single();
  if (error) {
    console.error("createRecipe", error);
    return null;
  }
  return (data as { id: string }).id;
}

export async function updateRecipe(
  id: string,
  patch: Partial<Pick<Recipe, "name" | "product_id" | "yield_qty" | "yield_unit" | "notes">>,
): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb
    .from("recipes")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) console.error("updateRecipe", error);
  return !error;
}

export async function deleteRecipe(id: string): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("recipes").delete().eq("id", id);
  if (error) console.error("deleteRecipe", error);
  return !error;
}

/** Reemplaza todos los ítems de una receta. */
export async function saveRecipeItems(
  recipeId: string,
  items: { ingredient_id: string; quantity: number; waste_pct: number }[],
): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error: delErr } = await sb.from("recipe_items").delete().eq("recipe_id", recipeId);
  if (delErr) {
    console.error("saveRecipeItems/delete", delErr);
    return false;
  }
  if (items.length === 0) return true;
  const rows = items.map((it) => ({ ...it, recipe_id: recipeId }));
  const { error: insErr } = await sb.from("recipe_items").insert(rows);
  if (insErr) {
    console.error("saveRecipeItems/insert", insErr);
    return false;
  }
  return true;
}

/* --------------------------- Config de precios --------------------------- */

export async function getPricingConfig(): Promise<PricingConfig> {
  const sb = getSupabaseBrowser();
  const fallback: PricingConfig = { id: 1, target_food_cost_pct: 30, round_to: 50 };
  if (!sb) return fallback;
  const { data, error } = await sb.from("pricing_config").select("*").eq("id", 1).single();
  if (error || !data) return fallback;
  return {
    id: 1,
    target_food_cost_pct: num((data as Record<string, unknown>).target_food_cost_pct) || 30,
    round_to: num((data as Record<string, unknown>).round_to),
  };
}

export async function updatePricingConfig(patch: {
  target_food_cost_pct?: number;
  round_to?: number;
}): Promise<boolean> {
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("pricing_config").update(patch).eq("id", 1);
  if (error) console.error("updatePricingConfig", error);
  return !error;
}
