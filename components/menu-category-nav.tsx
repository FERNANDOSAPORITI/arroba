"use client";

import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/catalog";
import { cn } from "@/lib/utils";

/** Nav horizontal sticky con scroll-spy para el menú. */
export function MenuCategoryNav({ categories }: { categories: Category[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActive(visible[0].target.id.replace("cat-", ""));
        }
      },
      { rootMargin: "-140px 0px -65% 0px", threshold: 0 },
    );

    categories.forEach((c) => {
      const el = document.getElementById(`cat-${c.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [categories]);

  // Mantener el chip activo visible en la barra
  useEffect(() => {
    const el = navRef.current?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [active]);

  return (
    <div className="sticky top-16 z-30 -mx-5 border-b border-hairline bg-cream/85 backdrop-blur-md md:-mx-8">
      <div
        ref={navRef}
        className="container-x flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((c) => (
          <a
            key={c.id}
            href={`#cat-${c.id}`}
            data-cat={c.id}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              active === c.id
                ? "bg-forest text-cream"
                : "bg-surface text-body hover:bg-mist hover:text-forest",
            )}
          >
            {c.name}
          </a>
        ))}
      </div>
    </div>
  );
}
