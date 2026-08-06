"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  LayoutDashboard,
  ChefHat,
  ReceiptText,
  LogOut,
  HardDrive,
  Package,
  Calculator,
} from "lucide-react";
import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/supabase/browser";
import { BrandMark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/admin/comandas", label: "Comandas", icon: ChefHat, exact: false },
  { href: "/admin/pedidos", label: "Pedidos", icon: ReceiptText, exact: false },
  { href: "/admin/stock", label: "Stock", icon: Package, exact: false },
  { href: "/admin/calculadora", label: "Calculadora", icon: Calculator, exact: false },
];

export function AdminGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const localMode = !isSupabaseConfigured;
  // undefined = cargando; null = sin sesión; Session = logueado
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (localMode) return;
    const sb = getSupabaseBrowser();
    if (!sb) {
      setSession(null);
      return;
    }
    let active = true;
    sb.auth
      .getSession()
      .then(({ data }) => {
        if (active) setSession(data.session);
      })
      .catch(() => {
        if (active) setSession(null);
      });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
      if (active) setSession(s);
    });
    // Red de seguridad: si en 4s la sesión no resolvió, asumimos "sin sesión"
    // y mandamos al login (evita que se quede cargando para siempre).
    const t = setTimeout(() => {
      if (active) setSession((cur) => (cur === undefined ? null : cur));
    }, 4000);
    return () => {
      active = false;
      sub.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, [localMode]);

  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    if (localMode) {
      if (isLogin) router.replace("/admin");
      return;
    }
    if (session === undefined) return;
    if (!session && !isLogin) router.replace("/admin/login");
    if (session && isLogin) router.replace("/admin");
  }, [localMode, session, isLogin, router]);

  // --- Modo local (sin Supabase): entra sin login ---
  if (localMode) {
    if (isLogin) return <FullScreenLoader />;
    return <AdminShell localMode>{children}</AdminShell>;
  }

  // --- Modo Supabase (con login) ---
  if (isLogin) {
    if (session) return <FullScreenLoader />;
    return <>{children}</>;
  }
  if (session === undefined || !session) return <FullScreenLoader />;
  return <AdminShell>{children}</AdminShell>;
}

function AdminShell({
  children,
  localMode = false,
}: {
  children: React.ReactNode;
  localMode?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const sb = getSupabaseBrowser();
    await sb?.auth.signOut();
    router.replace("/admin/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="sticky top-0 z-40 border-b border-hairline bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <Link href="/admin" className="flex items-center gap-2">
            <BrandMark withText={false} badgeClassName="h-10 w-10" />
            <span className="hidden rounded-full bg-mist px-2 py-0.5 text-xs font-medium text-forest sm:inline">
              Admin
            </span>
          </Link>

          <nav className="flex items-center gap-1 overflow-x-auto">
            {navLinks.map((l) => {
              const active = l.exact
                ? pathname === l.href
                : pathname === l.href || pathname.startsWith(l.href + "/");
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors",
                    active ? "bg-forest text-cream" : "text-body hover:bg-mist hover:text-forest",
                  )}
                >
                  <Icon size={16} />
                  <span className="hidden sm:inline">{l.label}</span>
                </Link>
              );
            })}
            {!localMode && (
              <button
                type="button"
                onClick={signOut}
                className="ml-1 inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-body transition-colors hover:bg-mist hover:text-terracotta"
                title="Cerrar sesión"
              >
                <LogOut size={16} />
                <span className="hidden md:inline">Salir</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {localMode && (
        <div className="border-b border-amber/30 bg-amber/10">
          <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-xs text-[#8a5a12] md:px-6">
            <HardDrive size={14} className="shrink-0" />
            <span>
              <span className="font-semibold">Modo local:</span> los pedidos se guardan
              solo en este navegador/dispositivo. Para que la cocina vea pedidos de los
              clientes desde otros dispositivos, conectá Supabase (ver{" "}
              <span className="font-medium">SUPABASE.md</span>).
            </span>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 md:py-8">
        {children}
      </main>
    </div>
  );
}

function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-cream">
      <div className="arroba-watermark animate-pulse text-5xl font-semibold text-forest/30">@</div>
    </div>
  );
}
