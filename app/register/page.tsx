"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/authStore";

export default function RegisterPage() {
  const router = useRouter();
  const { register, loading, error, errors } = useAuthStore();

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    password: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // helpers
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
  };

  const validateClient = () => {
    const msgs: string[] = [];

    const nombreOk =
      form.nombre.trim().length >= 2 &&
      form.nombre.trim().length <= 100 &&
      /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]+$/.test(form.nombre.trim());

    if (!nombreOk) {
      msgs.push(
        "El nombre debe tener 2-100 caracteres y solo letras/espacios."
      );
    }

    const emailOk = /\S+@\S+\.\S+/.test(form.email);
    if (!emailOk) msgs.push("Ingresa un email válido.");

    if (form.password.length < 8) {
      msgs.push("La contraseña debe tener al menos 8 caracteres.");
    }

    // Teléfono opcionalmente puedes quitarlo de validación estricta:
    // if (form.telefono.trim() === "") msgs.push("El teléfono es requerido.");

    return msgs;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const clientErrors = validateClient();
    if (clientErrors.length > 0) {
      // Mostramos los errores del cliente como uno general arriba
      alert(clientErrors.join("\n"));
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    const ok = await register({
      nombre: form.nombre.trim(),
      email: form.email.trim().toLowerCase(),
      telefono: form.telefono.trim(),
      password: form.password,
    });

    if (ok) {
      router.replace("/dashboard"); // redirige SOLO si el backend respondió OK
    } else {
      // si hubo errores del backend, sube al inicio para verlos
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Si alguna vez llegas a esta página con token válido, **no** redirigimos aquí.
  // Deja que el middleware te proteja cuando intentes ir a rutas privadas.

  return (
    <main className="auth-card">
      <div ref={topRef} />
      <form onSubmit={handleSubmit} className="card w-full max-w-md" aria-busy={loading}>
        <h1 className="text-2xl font-bold">Registro de usuario</h1>
        <p className="muted mb-4">Crea tu cuenta para empezar.</p>

        <div className="space-y-3">
          <div>
            <label htmlFor="nombre" className="block text-sm mb-1">
              Nombre completo
            </label>
            <input
              id="nombre"
              name="nombre"
              value={form.nombre}
              onChange={onChange}
              className="input"
              placeholder="Tu nombre"
              required
              autoComplete="name"
              autoFocus
            />
            <p className="mt-1 text-xs text-[--muted-foreground]">
              2-100 caracteres, solo letras y espacios.
            </p>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              className="input"
              placeholder="tu@email.com"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="telefono" className="block text-sm mb-1">
              Teléfono
            </label>
            <input
              id="telefono"
              name="telefono"
              value={form.telefono}
              onChange={onChange}
              className="input"
              placeholder="+506 8888 8888"
              autoComplete="tel"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm mb-1">
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPwd ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={onChange}
                className="input pr-16"
                placeholder="••••••••"
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute inset-y-0 right-2 my-auto rounded-md px-2 text-sm muted hover:underline"
                aria-label={showPwd ? "Ocultar contraseña" : "Mostrar contraseña"}
                title={showPwd ? "Ocultar" : "Mostrar"}
                tabIndex={-1}
              >
                {showPwd ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            <p className="mt-1 text-xs text-[--muted-foreground]">
              Recomendado: 8+ caracteres; mezcla mayúsculas, minúsculas, número y símbolo.
            </p>
          </div>
        </div>

        {/* Error general del backend */}
        {error && (
          <p className="mt-3 text-sm" style={{ color: "#ef4444" }}>
            {error}
          </p>
        )}

        {/* Errores detallados del backend */}
        {Array.isArray(errors) && errors.length > 0 && (
          <ul className="mt-2 space-y-1 text-sm" style={{ color: "#ef4444" }}>
            {errors.map((e: any, i: number) => (
              <li key={i}>
                <strong>{e.field}:</strong> {e.message}
              </li>
            ))}
          </ul>
        )}

        <button type="submit" disabled={loading} className="btn-primary mt-4">
          {loading ? "Registrando..." : "Crear cuenta"}
        </button>

        <p className="muted mt-4 text-center">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="hover:underline" style={{ color: "var(--color-accent)" }}>
            Inicia sesión
          </Link>
        </p>
      </form>
    </main>
  );
}
