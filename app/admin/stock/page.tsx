"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, AlertTriangle, Pencil, ShoppingCart, SlidersHorizontal, Truck } from "lucide-react";
import { Modal, AdminField, inputClass } from "@/components/admin/modal";
import {
  listIngredients,
  listSuppliers,
  createIngredient,
  updateIngredient,
  registerPurchase,
  adjustStock,
  createSupplier,
} from "@/lib/admin/inventory-client";
import { UNITS, type Ingredient, type Supplier } from "@/lib/inventory-types";
import { cn, formatARS } from "@/lib/utils";

type ModalKind = null | "new-ing" | "edit-ing" | "compra" | "ajuste" | "new-sup";

export default function StockPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState<ModalKind>(null);
  const [active, setActive] = useState<Ingredient | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [ings, sups] = await Promise.all([listIngredients(), listSuppliers()]);
    setIngredients(ings);
    setSuppliers(sups);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const lowStock = ingredients.filter(
    (i) => i.min_stock > 0 && i.current_stock <= i.min_stock,
  );

  function openModal(k: ModalKind, ing?: Ingredient) {
    setActive(ing ?? null);
    if (k === "edit-ing" && ing) {
      setForm({
        name: ing.name,
        unit: ing.unit,
        cost: String(ing.cost),
        min_stock: String(ing.min_stock),
        supplier_id: ing.supplier_id ?? "",
      });
    } else if (k === "new-ing") {
      setForm({ name: "", unit: "g", cost: "", current_stock: "0", min_stock: "0", supplier_id: "" });
    } else {
      setForm({});
    }
    setKind(k);
  }
  function closeModal() {
    setKind(null);
    setActive(null);
    setForm({});
  }
  const f = (k: string) => form[k] ?? "";
  const setF = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  async function submit() {
    setSaving(true);
    let ok = false;
    if (kind === "new-ing") {
      ok = await createIngredient({
        name: f("name").trim(),
        unit: f("unit"),
        cost: Number(f("cost")) || 0,
        current_stock: Number(f("current_stock")) || 0,
        min_stock: Number(f("min_stock")) || 0,
        supplier_id: f("supplier_id") || null,
      });
    } else if (kind === "edit-ing" && active) {
      ok = await updateIngredient(active.id, {
        name: f("name").trim(),
        unit: f("unit") as Ingredient["unit"],
        cost: Number(f("cost")) || 0,
        min_stock: Number(f("min_stock")) || 0,
        supplier_id: f("supplier_id") || null,
      });
    } else if (kind === "compra" && active) {
      ok = await registerPurchase(active, Number(f("qty")) || 0, Number(f("unit_cost")) || 0);
    } else if (kind === "ajuste" && active) {
      ok = await adjustStock(
        active,
        Number(f("delta")) || 0,
        f("reason").trim(),
        (Number(f("delta")) || 0) < 0 ? "merma" : "ajuste",
      );
    } else if (kind === "new-sup") {
      ok = await createSupplier({
        name: f("name").trim(),
        phone: f("phone") || null,
        contact: f("contact") || null,
      });
    }
    setSaving(false);
    if (ok) {
      closeModal();
      load();
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">Stock</h1>
          <p className="mt-1 text-sm text-body">
            {loading ? "Cargando…" : `${ingredients.length} ingredientes`}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openModal("new-sup")}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-body transition-colors hover:bg-mist"
          >
            <Truck size={15} /> Proveedor
          </button>
          <button
            type="button"
            onClick={() => openModal("new-ing")}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-forest px-4 text-sm font-medium text-cream transition-colors hover:bg-pine"
          >
            <Plus size={16} /> Ingrediente
          </button>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="mb-5 flex items-start gap-2 rounded-2xl border border-terracotta/30 bg-terracotta/10 p-4 text-sm text-terracotta">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>
            <span className="font-semibold">Stock bajo:</span>{" "}
            {lowStock.map((i) => i.name).join(", ")}. Conviene reponer.
          </span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        {ingredients.length === 0 ? (
          <p className="p-8 text-center text-sm text-body">
            {loading ? "Cargando…" : "Todavía no cargaste ingredientes. Tocá “Ingrediente”."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-hairline text-left text-xs text-body">
                <tr>
                  <th className="px-4 py-3 font-medium">Ingrediente</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Costo</th>
                  <th className="px-4 py-3 font-medium">Proveedor</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {ingredients.map((i) => {
                  const low = i.min_stock > 0 && i.current_stock <= i.min_stock;
                  return (
                    <tr key={i.id} className="hover:bg-cream/60">
                      <td className="px-4 py-3 font-medium text-ink">{i.name}</td>
                      <td className="px-4 py-3">
                        <span className={cn("tabular-nums", low ? "font-semibold text-terracotta" : "text-ink")}>
                          {i.current_stock} {i.unit}
                        </span>
                        {i.min_stock > 0 && (
                          <span className="ml-1 text-xs text-body">(mín {i.min_stock})</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-ink">
                        {formatARS(i.cost)}
                        <span className="text-xs text-body">/{i.unit}</span>
                      </td>
                      <td className="px-4 py-3 text-body">{i.suppliers?.name ?? "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <IconBtn title="Registrar compra" onClick={() => openModal("compra", i)}>
                            <ShoppingCart size={15} />
                          </IconBtn>
                          <IconBtn title="Ajustar stock" onClick={() => openModal("ajuste", i)}>
                            <SlidersHorizontal size={15} />
                          </IconBtn>
                          <IconBtn title="Editar" onClick={() => openModal("edit-ing", i)}>
                            <Pencil size={15} />
                          </IconBtn>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {suppliers.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-2 text-sm font-semibold text-ink">Proveedores</h2>
          <div className="flex flex-wrap gap-2">
            {suppliers.map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1.5 text-sm text-body"
              >
                <Truck size={13} className="text-forest" /> {s.name}
                {s.phone ? ` · ${s.phone}` : ""}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- Modal ---------------- */}
      <Modal open={kind !== null} onClose={closeModal} title={modalTitle(kind, active)}>
        {(kind === "new-ing" || kind === "edit-ing") && (
          <>
            <AdminField label="Nombre">
              <input className={inputClass} value={f("name")} onChange={(e) => setF("name", e.target.value)} placeholder="Ej: Carne picada" />
            </AdminField>
            <div className="grid grid-cols-2 gap-3">
              <AdminField label="Unidad">
                <select className={inputClass} value={f("unit")} onChange={(e) => setF("unit", e.target.value)}>
                  {UNITS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </AdminField>
              <AdminField label={`Costo por ${f("unit") || "unidad"}`}>
                <input className={inputClass} inputMode="decimal" value={f("cost")} onChange={(e) => setF("cost", e.target.value)} placeholder="0" />
              </AdminField>
            </div>
            {kind === "new-ing" && (
              <AdminField label="Stock inicial">
                <input className={inputClass} inputMode="decimal" value={f("current_stock")} onChange={(e) => setF("current_stock", e.target.value)} />
              </AdminField>
            )}
            <AdminField label="Stock mínimo (alerta)">
              <input className={inputClass} inputMode="decimal" value={f("min_stock")} onChange={(e) => setF("min_stock", e.target.value)} />
            </AdminField>
            <AdminField label="Proveedor (opcional)">
              <select className={inputClass} value={f("supplier_id")} onChange={(e) => setF("supplier_id", e.target.value)}>
                <option value="">— Sin proveedor —</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </AdminField>
          </>
        )}

        {kind === "compra" && active && (
          <>
            <p className="mb-3 text-sm text-body">
              Stock actual: <span className="font-medium text-ink">{active.current_stock} {active.unit}</span>
            </p>
            <AdminField label={`Cantidad comprada (${active.unit})`}>
              <input className={inputClass} inputMode="decimal" value={f("qty")} onChange={(e) => setF("qty", e.target.value)} placeholder="0" />
            </AdminField>
            <AdminField label={`Costo por ${active.unit}`}>
              <input className={inputClass} inputMode="decimal" value={f("unit_cost")} onChange={(e) => setF("unit_cost", e.target.value)} placeholder="0" />
            </AdminField>
            <p className="text-xs text-body">Se suma al stock y se actualiza el costo promedio.</p>
          </>
        )}

        {kind === "ajuste" && active && (
          <>
            <p className="mb-3 text-sm text-body">
              Stock actual: <span className="font-medium text-ink">{active.current_stock} {active.unit}</span>
            </p>
            <AdminField label={`Cantidad a ajustar (${active.unit}) — usá negativo para descontar`}>
              <input className={inputClass} inputMode="decimal" value={f("delta")} onChange={(e) => setF("delta", e.target.value)} placeholder="Ej: -200" />
            </AdminField>
            <AdminField label="Motivo">
              <input className={inputClass} value={f("reason")} onChange={(e) => setF("reason", e.target.value)} placeholder="Ej: merma, recuento, etc." />
            </AdminField>
          </>
        )}

        {kind === "new-sup" && (
          <>
            <AdminField label="Nombre del proveedor">
              <input className={inputClass} value={f("name")} onChange={(e) => setF("name", e.target.value)} />
            </AdminField>
            <div className="grid grid-cols-2 gap-3">
              <AdminField label="Teléfono">
                <input className={inputClass} value={f("phone")} onChange={(e) => setF("phone", e.target.value)} />
              </AdminField>
              <AdminField label="Contacto">
                <input className={inputClass} value={f("contact")} onChange={(e) => setF("contact", e.target.value)} />
              </AdminField>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="mt-2 h-11 w-full rounded-full bg-forest text-sm font-medium text-cream transition-colors hover:bg-pine disabled:opacity-60"
        >
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </Modal>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="grid h-8 w-8 place-items-center rounded-full text-body transition-colors hover:bg-mist hover:text-forest"
    >
      {children}
    </button>
  );
}

function modalTitle(kind: ModalKind, ing: Ingredient | null): string {
  switch (kind) {
    case "new-ing": return "Nuevo ingrediente";
    case "edit-ing": return `Editar ${ing?.name ?? ""}`;
    case "compra": return `Compra · ${ing?.name ?? ""}`;
    case "ajuste": return `Ajustar stock · ${ing?.name ?? ""}`;
    case "new-sup": return "Nuevo proveedor";
    default: return "";
  }
}
