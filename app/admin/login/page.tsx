"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { BrandMark } from "@/components/brand-mark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const sb = getSupabaseBrowser();
    if (!sb) {
      setError("Supabase no está configurado.");
      setLoading(false);
      return;
    }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      setError("Email o contraseña incorrectos.");
      setLoading(false);
      return;
    }
    router.replace("/admin");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-cream px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandMark withText={false} badgeClassName="h-20 w-20 rounded-2xl" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
            Panel de Arroba
          </h1>
          <p className="mt-1 text-sm text-body">Ingresá para gestionar tus pedidos.</p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-hairline bg-surface p-6"
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="h-11 w-full rounded-xl border border-hairline bg-cream px-3 text-ink outline-none focus:border-forest"
            />
          </label>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="h-11 w-full rounded-xl border border-hairline bg-cream px-3 text-ink outline-none focus:border-forest"
            />
          </label>

          {error && (
            <p className="mt-4 rounded-xl bg-terracotta/10 p-3 text-sm font-medium text-terracotta">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-medium text-cream transition-colors hover:bg-pine disabled:opacity-60"
          >
            <LogIn size={17} />
            {loading ? "Ingresando…" : "Ingresar"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-body">
          El usuario se crea desde el panel de Supabase (Authentication → Users).
        </p>
      </div>
    </div>
  );
}
