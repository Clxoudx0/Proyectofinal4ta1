"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function NewUserPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setOk(null);
    try {
      // backend espera name + email; phone es opcional.
      // por compatibilidad mandamos phone y telefono (si tu API usa "telefono").
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        telefono: form.phone.trim() || undefined,
      };
      const res = await api.post("/users", payload);
      if (res.data?.success === false) {
        throw new Error(res.data?.message || "No se pudo crear el usuario");
      }
      setOk("Usuario creado correctamente");
      // Pequeño delay para que vea el mensaje
      setTimeout(() => router.push("/users"), 800);
    } catch (e: any) {
      const msg =
        e.response?.data?.errors?.[0]?.message ||
        e.response?.data?.message ||
        e.message ||
        "Error al crear usuario";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="text-2xl font-semibold">Nuevo usuario</h1>
        <p className="text-sm text-white/60">Crea un usuario básico</p>
      </div>

      <div className="mx-auto max-w-7xl px-4">
        <form
          onSubmit={onSubmit}
          className="max-w-md rounded-2xl border border-white/10 bg-white/3 p-6"
        >
          <label className="mb-1 block text-sm">Nombre</label>
          <input
            name="name"
            value={form.name}
            onChange={onChange}
            required
            placeholder="Juan Pérez"
            className="mb-4 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 outline-none placeholder:text-white/30 focus:border-emerald-500"
          />

          <label className="mb-1 block text-sm">Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={onChange}
            required
            placeholder="juan@correo.com"
            className="mb-4 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 outline-none placeholder:text-white/30 focus:border-emerald-500"
          />

          <label className="mb-1 block text-sm">
            Teléfono <span className="text-white/40">(opcional)</span>
          </label>
          <input
            name="phone"
            value={form.phone}
            onChange={onChange}
            placeholder="+506 8888-8888"
            className="mb-4 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 outline-none placeholder:text-white/30 focus:border-emerald-500"
          />

          {err && <p className="mb-3 text-sm text-red-400">{err}</p>}
          {ok && <p className="mb-3 text-sm text-emerald-400">{ok}</p>}

          <div className="flex items-center gap-2">
            <button
              disabled={loading}
              className="rounded-xl border border-white/15 bg-emerald-600/90 px-4 py-2 text-sm font-medium hover:bg-emerald-600 disabled:opacity-50"
            >
              {loading ? "Guardando…" : "Crear usuario"}
            </button>

            <button
              type="button"
              onClick={() => router.push("/users")}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
            >
              Cancelar
            </button>
          </div>
        </form>

        <div className="mt-6">
          <a href="/users" className="text-sm text-white/70 underline hover:text-white">
            ← Volver al listado
          </a>
        </div>
      </div>
    </div>
  );
}
