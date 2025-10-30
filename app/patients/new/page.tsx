"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function NewPatientPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    species: "Perro",
    breed: "",
    age: "",
    medicalHistory: "",
    ownerId: "",
  });
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    if (!form.name.trim() || !form.ownerId.trim()) {
      setErrMsg("Nombre y OwnerID son obligatorios.");
      return;
    }
    const payload = {
      name: form.name.trim(),
      species: form.species as "Perro" | "Gato" | "Ave" | "Otro",
      breed: form.breed.trim() || null,
      age: form.age.trim() ? Number(form.age) : null,
      medicalHistory: form.medicalHistory.trim() || null,
      ownerId: Number(form.ownerId),
    };
    try {
      setLoading(true);
      await api.post("/patients", payload);
      router.replace("/patients");
    } catch (err: any) {
      setErrMsg(err?.response?.data?.message || "Error interno del servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/patients" className="rounded-xl border px-4 py-2 text-sm hover:bg-[--muted]/20">
          ← Volver a pacientes
        </Link>
        <Link href="/dashboard" className="rounded-xl border px-4 py-2 text-sm hover:bg-[--muted]/20">
          Volver al menú principal
        </Link>
      </div>

      <h1 className="mb-4 text-2xl font-bold">Nuevo paciente</h1>

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-[--card] p-6 shadow-sm">
        <div>
          <label className="mb-1 block text-sm">Nombre</label>
          <input name="name" value={form.name} onChange={onChange} className="w-full rounded-xl border bg-[--card]/60 px-4 py-2" required />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm">Especie</label>
            <select name="species" value={form.species} onChange={onChange} className="w-full rounded-xl border bg-[--card]/60 px-4 py-2">
              <option value="Perro">Perro</option>
              <option value="Gato">Gato</option>
              <option value="Ave">Ave</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm">Raza (opcional)</label>
            <input name="breed" value={form.breed} onChange={onChange} className="w-full rounded-xl border bg-[--card]/60 px-4 py-2" />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm">Edad (número, opcional)</label>
            <input name="age" type="number" min={0} value={form.age} onChange={onChange} className="w-full rounded-xl border bg-[--card]/60 px-4 py-2" />
          </div>
          <div>
            <label className="mb-1 block text-sm">OwnerID</label>
            <input
              name="ownerId"
              type="number"
              min={1}
              value={form.ownerId}
              onChange={onChange}
              className="w-full rounded-xl border bg-[--card]/60 px-4 py-2"
              required
            />
            <p className="mt-1 text-xs text-[--muted-foreground]">
              Ingresa el <strong>ID</strong> de un propietario existente.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm">Historial médico (opcional)</label>
          <textarea name="medicalHistory" rows={4} value={form.medicalHistory} onChange={onChange} className="w-full rounded-xl border bg-[--card]/60 px-4 py-2" />
        </div>

        {errMsg && <div className="rounded-xl border border-red-400 bg-red-50/10 px-4 py-2 text-sm text-red-500">{errMsg}</div>}

        <div className="flex items-center gap-2">
          <button disabled={loading} className="rounded-xl bg-green-600 px-4 py-2 text-white hover:brightness-110 disabled:opacity-60">
            {loading ? "Creando..." : "Crear"}
          </button>
          <Link href="/patients" className="rounded-xl border px-4 py-2 hover:bg-[--muted]/20">
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  );
}
