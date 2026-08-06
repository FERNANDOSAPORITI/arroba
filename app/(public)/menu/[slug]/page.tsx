import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { ProductOrderForm } from "@/components/product-order-form";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/badge";
import {
  products,
  getProductBySlug,
  getModifierGroupsForProduct,
  getCategory,
  getProductsByCategory,
} from "@/lib/catalog";
import { formatARS } from "@/lib/utils";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Producto no encontrado" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const groups = getModifierGroupsForProduct(product);
  const category = getCategory(product.categoryId);
  const related = getProductsByCategory(product.categoryId)
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  return (
    <div className="container-x pb-20 pt-6 md:pt-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-body">
        <Link href="/menu" className="hover:text-forest">
          Menú
        </Link>
        <ChevronRight size={14} />
        {category && (
          <>
            <Link href={`/menu#cat-${category.id}`} className="hover:text-forest">
              {category.name}
            </Link>
            <ChevronRight size={14} />
          </>
        )}
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Imagen */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-hairline bg-mist/40">
            <ProductImage
              src={product.image}
              alt={product.name}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>

        {/* Info + pedido */}
        <div>
          {product.tags && product.tags.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {product.tags.map((t) => (
                <Badge key={t} tag={t}>
                  {t}
                </Badge>
              ))}
            </div>
          )}

          <h1 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold text-ink">
              {formatARS(product.price)}
            </span>
            {product.unitLabel && (
              <span className="text-sm text-body">{product.unitLabel}</span>
            )}
          </div>

          <p className="mt-5 text-lg leading-relaxed text-body">
            {product.longDescription ?? product.description}
          </p>

          <div className="mt-8 border-t border-hairline pt-8">
            <ProductOrderForm product={product} groups={groups} />
          </div>
        </div>
      </div>

      {/* Relacionados */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight text-ink">
            También te puede gustar
          </h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
