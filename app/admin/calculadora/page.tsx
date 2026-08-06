"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Save, Calculator, X } from "lucide-react";
import { inputClass } from "@/components/admin/modal";
import {
  listRecipes,
  listIngredients,
  getPricingConfig,
  updatePricingConfig,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  saveRecipeItems,
} from "@/lib/admin/inventory-client";
import type { Ingredient, Recipe } from "@/lib/inventory-types";
import {
  costPerUnit,
  foodCostPctFor,
  marginPerUnit,
  suggestedPrice,
} from "@/lib/pricing";
import { products } from "@/lib/catalog";
import { cn, formatARS } from "@/lib/utils";

type DraftItem = { ingredient_id: string; quantity: string; waste_pct: string };
type Draft = {
  name: string;
  yield_qty: string;
  product_id: string;
  items: DraftItem[];
};

export default function CalculadoraPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [targetPct, setTargetPct] = useState("30");
  const [roundStep, setRoundStep] = useState("50");
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const ingById = useMemo(
    () => Object.fromEntries(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  const selectRecipe = useCallback((r: Recipe) => {
    setSelectedId(r.id);
    setDraft({
      name: r.name,
      yield_qty: String(r.yield_qty),
      product_id: r.product_id ?? "",
      items: (r.recipe_items ?? []).map((it) => ({
        ingredient_id: it.ingredient_id,
        quantity: String(it.quantity),
        waste_pct: String(it.waste_pct),
      })),
    });
  }, []);

  const load = useCallback(
    async (keepId?: string) => {
      const [recs, ings, cfg] = await Promise.all([
        listRecipes(),
        listIngredients(),
        getPricingConfig(),
      ]);
      setRecipes(recs);
      setIngredients(ings);
      setTargetPct(String(cfg.target_food_cost_pct));
      setRoundStep(String(cfg.round_to));
      setLoading(false);
      const target = keepId
        ? recs.find((r) => r.id === keepId)
        : recs.find((r) => r.id === selectedId) ?? recs[0];
      if (target) selectRecipe(target);
      else {
        setSelectedId(null);
        setDraft(null);
      }
    },
    [selectRecipe, selectedId],
  );

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ----------- cálculos ----------- */
  const ingredientCost = useMemo(() => {
    if (!draft) return 0;
    return draft.items.reduce((acc, it) => {
      const ing = ingById[it.ingredient_id];
      if (!ing) return acc;
      const qty = Number(it.quantity) || 0;
      const waste = Number(it.waste_pct) || 0;
      return acc + qty * (1 + waste / 100) * ing.cost;
    }, 0);
  }, [draft, ingById]);

  const yieldQty = Number(draft?.yield_qty) || 0;
  const unitCost = costPerUnit(ingredientCost, yieldQty);
  const pct = Number(targetPct) || 0;
  const step = Number(roundStep) || 0;
  const sugUnit = suggestedPrice(unitCost, pct, step);
  const sugDozen = suggestedPrice(unitCost * 12, pct, step);

  const linkedProduct = products.find((p) => p.id === draft?.product_id);
  const currentFoodCost = linkedProduct ? foodCostPctFor(unitCost, linkedProduct.price) : 0;

  /* ----------- acciones ----------- */
  async function handleNew() {
    const name = window.prompt("Nombre de la receta (ej: Empanada de carne):");
    if (!name?.trim()) return;
    const id = await createRecipe({ name: name.trim(), yield_qty: 12, yield_unit: "unidad" });
    if (id) await load(id);
  }

  async function handleSave() {
    if (!selectedId || !draft) return;
    setSaving(true);
    await updateRecipe(selectedId, {
      name: draft.name.trim(),
      yield_qty: Number(draft.yield_qty) || 1,
      product_id: draft.product_id || null,
    });
    await saveRecipeItems(
      selectedId,
      draft.items
        .filter((it) => it.ingredient_id)
        .map((it) => ({
          ingredient_id: it.ingredient_id,
          quantity: Number(it.quantity) || 0,
          waste_pct: Number(it.waste_pct) || 0,
        })),
    );
    setSaving(false);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1500);
    load(selectedId);
  }

  async function handleDelete() {
    if (!selectedId || !draft) return;
    if (!window.confirm(`¿Eliminar la receta "${draft.name}"?`)) return;
    await deleteRecipe(selectedId);
    setSelectedId(null);
    setDraft(null);
    load();
  }

  async function handleSaveConfig() {
    await updatePricingConfig({
      target_food_cost_pct: Number(targetPct) || 30,
      round_to: Number(roundStep) || 0,
    });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1500);
  }

  function setDraftItem(idx: number, patch: Partial<DraftItem>) {
    setDraft((d) =>
      d ? { ...d, items: d.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) } : d,
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
          Calculadora de precios
        </h1>
        <p className="mt-1 text-sm text-body">
          Armá la receta con sus ingredientes y la calculadora te sugiere el precio según el
          food-cost. Los costos salen de Stock.
        </p>
      </div>

      {ingredients.length === 0 && !loading && (
        <div className="mb-5 rounded-2xl border border-amber/30 bg-amber/10 p-4 text-sm text-[#8a5a12]">
          Primero cargá ingredientes (con su costo) en <span className="font-semibold">Stock</span> para poder armar recetas.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Lista de recetas */}
        <aside>
          <button
            type="button"
            onClick={handleNew}
            className="mb-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-forest text-sm font-medium text-cream transition-colors hover:bg-pine"
          >
            <Plus size={16} /> Nueva receta
          </button>
          <div className="flex flex-col gap-1">
            {recipes.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRecipe(r)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                  selectedId === r.id
                    ? "bg-forest text-cream"
                    : "bg-surface text-body hover:bg-mist",
                )}
              >
                {r.name}
              </button>
            ))}
            {recipes.length === 0 && !loading && (
              <p className="px-1 py-4 text-sm text-body">Sin recetas todavía.</p>
            )}
          </div>
        </aside>

        {/* Editor */}
        {draft ? (
          <div className="rounded-2xl border border-hairline bg-surface p-5 md:p-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-ink">Nombre</span>
                <input className={inputClass} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-ink">Rinde (unidades)</span>
                <input className={inputClass} inputMode="numeric" value={draft.yield_qty} onChange={(e) => setDraft({ ...draft, yield_qty: e.target.value })} />
              </label>
            </div>
            <label className="mt-3 block">
              <span className="mb-1 block text-sm font-medium text-ink">Producto del menú (opcional)</span>
              <select className={inputClass} value={draft.product_id} onChange={(e) => setDraft({ ...draft, product_id: e.target.value })}>
                <option value="">— Sin vincular —</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>

            {/* Ingredientes de la receta */}
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">Ingredientes</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      items: [...draft.items, { ingredient_id: ingredients[0]?.id ?? "", quantity: "0", waste_pct: "0" }],
                    })
                  }
                  disabled={ingredients.length === 0}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-mist px-3 text-sm font-medium text-forest transition-colors hover:bg-basil/25 disabled:opacity-50"
                >
                  <Plus size={15} /> Agregar
                </button>
              </div>

              {draft.items.length === 0 ? (
                <p className="py-4 text-sm text-body">Agregá los ingredientes de la receta.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {draft.items.map((it, idx) => {
                    const ing = ingById[it.ingredient_id];
                    const qty = Number(it.quantity) || 0;
                    const waste = Number(it.waste_pct) || 0;
                    const lineCost = ing ? qty * (1 + waste / 100) * ing.cost : 0;
                    return (
                      <div key={idx} className="flex flex-wrap items-end gap-2 rounded-xl border border-hairline p-2">
                        <label className="min-w-[8rem] flex-1">
                          <span className="mb-0.5 block text-xs text-body">Ingrediente</span>
                          <select
                            className={cn(inputClass, "h-9")}
                            value={it.ingredient_id}
                            onChange={(e) => setDraftItem(idx, { ingredient_id: e.target.value })}
                          >
                            {ingredients.map((i) => (
                              <option key={i.id} value={i.id}>{i.name}</option>
                            ))}
                          </select>
                        </label>
                        <label className="w-20">
                          <span className="mb-0.5 block text-xs text-body">Cant. {ing ? `(${ing.unit})` : ""}</span>
                          <input className={cn(inputClass, "h-9")} inputMode="decimal" value={it.quantity} onChange={(e) => setDraftItem(idx, { quantity: e.target.value })} />
                        </label>
                        <label className="w-16">
                          <span className="mb-0.5 block text-xs text-body">Merma %</span>
                          <input className={cn(inputClass, "h-9")} inputMode="decimal" value={it.waste_pct} onChange={(e) => setDraftItem(idx, { waste_pct: e.target.value })} />
                        </label>
                        <div className="w-20 pb-1.5 text-right text-sm font-medium text-ink">
                          {formatARS(lineCost)}
                        </div>
                        <button
                          type="button"
                          onClick={() => setDraft({ ...draft, items: draft.items.filter((_, i) => i !== idx) })}
                          aria-label="Quitar"
                          className="mb-1 grid h-9 w-9 place-items-center rounded-full text-body hover:bg-mist hover:text-terracotta"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Resultado */}
            <div className="mt-6 grid gap-4 rounded-2xl bg-mist/40 p-4 sm:grid-cols-2">
              <div className="space-y-1 text-sm">
                <Row label="Costo de ingredientes" value={formatARS(ingredientCost)} />
                <Row label={`Costo por unidad (rinde ${yieldQty || 0})`} value={formatARS(unitCost)} strong />
                {linkedProduct && (
                  <Row
                    label={`Precio actual en el menú`}
                    value={`${formatARS(linkedProduct.price)} · food-cost ${currentFoodCost.toFixed(0)}%`}
                  />
                )}
              </div>
              <div className="rounded-xl bg-surface p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Calculator size={16} className="text-forest" />
                  <span className="text-sm font-medium text-ink">Precio sugerido</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-body">por unidad</span>
                  <span className="font-display text-2xl font-semibold text-forest">{formatARS(sugUnit)}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-sm text-body">por docena</span>
                  <span className="font-display text-lg font-semibold text-ink">{formatARS(sugDozen)}</span>
                </div>
                <p className="mt-2 text-xs text-body">
                  Margen por unidad: {formatARS(marginPerUnit(unitCost, sugUnit))}
                </p>
              </div>
            </div>

            {/* Config food-cost */}
            <div className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-hairline p-4">
              <label className="w-32">
                <span className="mb-0.5 block text-xs text-body">Food-cost objetivo %</span>
                <input className={cn(inputClass, "h-9")} inputMode="decimal" value={targetPct} onChange={(e) => setTargetPct(e.target.value)} />
              </label>
              <label className="w-32">
                <span className="mb-0.5 block text-xs text-body">Redondear a</span>
                <input className={cn(inputClass, "h-9")} inputMode="decimal" value={roundStep} onChange={(e) => setRoundStep(e.target.value)} />
              </label>
              <button type="button" onClick={handleSaveConfig} className="h-9 rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-body hover:bg-mist">
                Guardar como predeterminado
              </button>
              <p className="w-full text-xs text-body">
                El precio MVP considera solo el costo de ingredientes (no mano de obra ni gastos fijos).
              </p>
            </div>

            {/* Acciones */}
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-6 text-sm font-medium text-cream transition-colors hover:bg-pine disabled:opacity-60"
              >
                <Save size={16} /> {saving ? "Guardando…" : savedFlag ? "¡Guardado!" : "Guardar receta"}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-hairline px-4 text-sm font-medium text-terracotta hover:bg-terracotta/10"
              >
                <X size={15} /> Eliminar
              </button>
            </div>
          </div>
        ) : (
          <div className="grid place-items-center rounded-2xl border border-dashed border-hairline bg-surface/50 py-20 text-center text-sm text-body">
            {loading ? "Cargando…" : "Elegí una receta o creá una nueva."}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-body">{label}</span>
      <span className={cn(strong ? "font-display text-base font-semibold text-ink" : "text-ink")}>
        {value}
      </span>
    </div>
  );
}
