"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";

type FieldError = { field?: string; message: string };

export default function NewOwnerPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);

  const onChange =
    (name: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [name]: e.target.value }));
    };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setFieldErrors([]);
    setLoading(true);

    try {
      // Backend espera: fullName (req), email (opt), phone (opt), address (opt)
      await api.post("/owners", {
        fullName: form.fullName.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
      });

      router.push("/owners"); // a la lista
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "No se pudo crear el propietario";
      setErr(msg);

      // Muestra errores de validación si vienen del backend
      const errs = error?.response?.data?.errors;
      if (Array.isArray(errs)) {
        setFieldErrors(
          errs.map((e: any) => ({
            field: e.field || e.param,
            message: e.message || e.msg,
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/owners"
            className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
          >
            ← Volver a propietarios
          </Link>
          <h1 className="text-2xl font-bold">Nuevo propietario</h1>
        </div>

        <button
          onClick={() => router.push("/dashboard")}
          className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
        >
          Volver al menú principal
        </button>
      </div>

      {/* Card/form */}
      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-2xl border border-gray-800 bg-white/5 p-6 backdrop-blur"
      >
        <div>
          <label className="mb-1 block text-sm text-gray-300">Nombre</label>
          <input
            value={form.fullName}
            onChange={onChange("fullName")}
            placeholder="Nombre completo"
            className="w-full rounded-xl border border-gray-800 bg-gray-900/60 px-3 py-2 text-sm text-gray-100 outline-none ring-0 placeholder:text-gray-500 focus:border-gray-700"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-gray-300">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={onChange("email")}
            placeholder="correo@ejemplo.com"
            className="w-full rounded-xl border border-gray-800 bg-gray-900/60 px-3 py-2 text-sm text-gray-100 outline-none ring-0 placeholder:text-gray-500 focus:border-gray-700"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-gray-300">Teléfono</label>
            <input
              value={form.phone}
              onChange={onChange("phone")}
              placeholder="+506 8888 8888"
              className="w-full rounded-xl border border-gray-800 bg-gray-900/60 px-3 py-2 text-sm text-gray-100 outline-none ring-0 placeholder:text-gray-500 focus:border-gray-700"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-gray-300">Dirección</label>
            <input
              value={form.address}
              onChange={onChange("address")}
              placeholder="Dirección (opcional)"
              className="w-full rounded-xl border border-gray-800 bg-gray-900/60 px-3 py-2 text-sm text-gray-100 outline-none ring-0 placeholder:text-gray-500 focus:border-gray-700"
            />
          </div>
        </div>

        {/* Errores */}
        {(err || fieldErrors.length > 0) && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {err && <p className="mb-1">{err}</p>}
            {fieldErrors.length > 0 && (
              <ul className="list-inside list-disc space-y-1">
                {fieldErrors.map((e, i) => (
                  <li key={i}>
                    {e.field ? <strong>{e.field}: </strong> : null}
                    {e.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "Creando..." : "Crear"}
          </button>

          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-xl border border-gray-700 bg-gray-800 px-5 py-2 text-sm text-gray-200 hover:bg-gray-700"
          >
            Cancelar
          </button>
        </div>
      </form>
    </main>
  );
}
