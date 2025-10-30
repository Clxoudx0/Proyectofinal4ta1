"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getOwner, updateOwner, deleteOwner, type Owner } from "@/lib/ownersApi";

export default function EditOwnerPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const ownerId = Number(params.id);

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const o: Owner = await getOwner(ownerId);
        setForm({
          nombre: (o.nombre ?? o.name ?? "") as string,
          email: o.email,
          telefono: (o.telefono ?? o.phone ?? "") as string,
          direccion: (o.direccion ?? o.address ?? "") as string,
        });
      } catch (e: any) {
        setErr(e?.response?.data?.message || "No se pudo cargar el propietario");
      } finally {
        setLoading(false);
      }
    })();
  }, [ownerId]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setSaving(true);
    try {
      await updateOwner(ownerId, form);
      router.replace("/owners");
    } catch (e: any) {
      setErr(e?.response?.data?.message || "No se pudo actualizar");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    const ok = confirm("¿Eliminar este propietario? Esta acción no se puede deshacer.");
    if (!ok) return;
    try {
      await deleteOwner(ownerId);
      router.replace("/owners");
    } catch (e: any) {
      alert(e?.response?.data?.message || "No se pudo eliminar");
    }
  };

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <div className="rounded-xl border bg-white p-6 shadow-sm">Cargando...</div>
      </main>
    );
  }

  return (
    <main className="p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Editar propietario</h1>
        <div className="flex gap-2">
          <button onClick={() => router.back()} className="rounded-lg border px-4 py-2">
            Volver
          </button>
          <button onClick={onDelete} className="rounded-lg border px-4 py-2 text-red-600">
            Eliminar
          </button>
        </div>
      </header>

      <form onSubmit={onSave} className="max-w-lg rounded-xl border bg-white p-6 shadow-sm">
        <label className="block text-sm mb-1">Nombre</label>
        <input
          name="nombre"
          value={form.nombre}
          onChange={onChange}
          className="mb-3 w-full rounded-lg border p-2"
          required
        />

        <label className="block text-sm mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={onChange}
          className="mb-3 w-full rounded-lg border p-2"
          required
        />

        <label className="block text-sm mb-1">Teléfono</label>
        <input
          name="telefono"
          value={form.telefono}
          onChange={onChange}
          className="mb-3 w-full rounded-lg border p-2"
        />

        <label className="block text-sm mb-1">Dirección</label>
        <input
          name="direccion"
          value={form.direccion}
          onChange={onChange}
          className="mb-4 w-full rounded-lg border p-2"
        />

        {err && <p className="mb-3 text-sm text-red-600">{err}</p>}

        <div className="flex gap-2">
          <button type="button" onClick={() => router.push("/owners")} className="rounded-lg border px-4 py-2">
            Cancelar
          </button>
          <button disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-white">
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </main>
  );
}
