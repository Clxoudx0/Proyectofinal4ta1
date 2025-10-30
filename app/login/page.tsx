"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/lib/authStore";

export default function LoginPage() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/dashboard";

  const { login, getProfile, user, loading, error } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  // Si ya hay token en localStorage, intenta hidratar perfil
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (token && !user) {
      getProfile().catch(() => {});
    }
  }, [getProfile, user]);

  // Redirige cuando exista user
  useEffect(() => {
    if (user) router.replace(next);
  }, [user, router, next]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await login(email, password);
    // El redirect lo hace el useEffect cuando user existe
  };

  return (
    <main className="auth-card">
      <form
        onSubmit={onSubmit}
        className="card w-full max-w-md"
        aria-busy={loading}
      >
        <h1 className="text-2xl font-bold">Iniciar sesión</h1>
        <p className="muted mb-4">Accede con tu cuenta para continuar.</p>

        <div className="space-y-3">
          <div>
            <label className="block text-sm mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="password">
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={show ? "text" : "password"}
                className="input pr-10"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute inset-y-0 right-2 my-auto rounded-md px-2 text-sm muted hover:underline"
                aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
                title={show ? "Ocultar" : "Mostrar"}
                tabIndex={-1}
              >
                {show ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-3 text-sm" style={{ color: "#ef4444" /* red-500 */ }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary mt-4"
        >
          {loading ? "Ingresando..." : "Entrar"}
        </button>

        <p className="muted mt-4 text-center">
          ¿No tienes cuenta?{" "}
          <Link href="/register" className="hover:underline" style={{ color: "var(--color-accent)" }}>
            Regístrate
          </Link>
        </p>
      </form>
    </main>
  );
}
