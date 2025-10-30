"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";

type Patient = {
  id: number;
  name: string;
  species: "Perro" | "Gato" | "Ave" | "Otro";
  breed?: string | null;
  age?: number | null;
  medicalHistory?: string | null;
  ownerId: number;
};

type PageMeta = {
  currentPage: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const page = meta?.currentPage ?? 1;
  const pageSize = 10;

  const subtitle = useMemo(() => {
    if (!meta) return "";
    const start = (meta.currentPage - 1) * meta.pageSize + 1;
    const end = Math.min(meta.currentPage * meta.pageSize, meta.total);
    return `Mostrando ${start}-${end} de ${meta.total}`;
  }, [meta]);

  const fetchPatients = async (opts?: { page?: number; q?: string }) => {
    try {
      setLoading(true);
      setError(null);
      const params: any = { page: opts?.page ?? page, pageSize };
      const query = typeof opts?.q === "string" ? opts.q : q;
      if (query?.trim()) params.q = query.trim();

      const { data } = await api.get("/patients", { params });
      setPatients(data.data || []);
      setMeta(data.pagination || null);
    } catch (err: any) {
      setError(err?.response?.data?.message || "No se pudieron cargar los pacientes");
      setPatients([]);
      setMeta({
        currentPage: 1,
        pageSize,
        total: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients({ page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    fetchPatients({ page: 1, q });
  };

  const onClear = () => {
    setQ("");
    fetchPatients({ page: 1, q: "" });
  };

  const gotoPage = (p: number) => {
    if (!meta) return;
    if (p < 1 || p > meta.totalPages) return;
    fetchPatients({ page: p });
  };

  const onDelete = async (id: number) => {
    if (!confirm("¿Eliminar este paciente?")) return;
    try {
      setDeletingId(id);
      await api.delete(`/patients/${id}`);
      const remaining = patients.length - 1;
      if (remaining === 0 && (meta?.currentPage ?? 1) > 1) {
        await fetchPatients({ page: (meta?.currentPage ?? 2) - 1 });
      } else {
        await fetchPatients({ page: meta?.currentPage ?? 1 });
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || "No se pudo eliminar");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Pacientes</h1>
          {subtitle && <p className="mt-1 text-sm text-[--muted-foreground]">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          <Link href="/patients/new" className="rounded-xl bg-blue-600 px-4 py-2 text-white shadow-sm hover:brightness-110">
            Nuevo paciente
          </Link>
          <Link href="/dashboard" className="rounded-xl border px-4 py-2 text-sm hover:bg-[--muted]/20">
            Volver al menú principal
          </Link>
        </div>
      </div>

      <form onSubmit={onSearch} className="mb-4 flex items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nombre / especie / raza..."
          className="w-full rounded-xl border bg-[--card]/60 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-600/40"
        />
        <button type="button" onClick={onClear} className="rounded-xl border px-4 py-2 text-sm hover:bg-[--muted]/20">
          Limpiar
        </button>
        <button type="submit" className="rounded-xl bg-neutral-900 px-4 py-2 text-sm text-white hover:brightness-110">
          Buscar
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border bg-[--card] shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 bg-[--muted]/40 backdrop-blur text-left">
              <tr>
                <th className="px-4 py-3 font-medium text-[--muted-foreground]">ID</th>
                <th className="px-4 py-3 font-medium text-[--muted-foreground]">Nombre</th>
                <th className="px-4 py-3 font-medium text-[--muted-foreground]">Especie</th>
                <th className="px-4 py-3 font-medium text-[--muted-foreground]">Raza</th>
                <th className="px-4 py-3 font-medium text-[--muted-foreground]">Edad</th>
                <th className="px-4 py-3 font-medium text-[--muted-foreground]">OwnerID</th>
                <th className="px-4 py-3 text-right font-medium text-[--muted-foreground]">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {loading &&
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`sk-${i}`} className="border-t">
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 w-[8ch] animate-pulse rounded bg-[--muted]" />
                      </td>
                    ))}
                  </tr>
                ))}

              {!loading && patients.length === 0 && (
                <tr className="border-t">
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[--muted-foreground]">
                    {error ?? "No hay pacientes para mostrar."}
                  </td>
                </tr>
              )}

              {!loading &&
                patients.map((p) => (
                  <tr key={p.id} className="border-t hover:bg-[--muted]/10">
                    <td className="px-4 py-3">{p.id}</td>
                    <td className="px-4 py-3">{p.name}</td>
                    <td className="px-4 py-3">{p.species}</td>
                    <td className="px-4 py-3">{p.breed || <span className="text-[--muted-foreground]">—</span>}</td>
                    <td className="px-4 py-3">{p.age ?? <span className="text-[--muted-foreground]">—</span>}</td>
                    <td className="px-4 py-3">{p.ownerId}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button disabled className="cursor-not-allowed rounded-xl border px-3 py-1.5 text-xs text-[--muted-foreground]">
                          Editar
                        </button>
                        <button
                          onClick={() => onDelete(p.id)}
                          disabled={deletingId === p.id}
                          className="rounded-xl border border-red-400 bg-red-50/10 px-3 py-1.5 text-xs text-red-500 hover:bg-red-500 hover:text-white disabled:opacity-60"
                        >
                          {deletingId === p.id ? "Eliminando..." : "Eliminar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-2 border-t px-4 py-3 text-sm">
          <button onClick={() => gotoPage((meta?.currentPage ?? 1) - 1)} disabled={!meta?.hasPrevPage} className="rounded-xl border px-3 py-1.5 disabled:opacity-50">
            ← Anterior
          </button>
          <div className="text-[--muted-foreground]">{meta ? `Página ${meta.currentPage} de ${meta.totalPages}` : "—"}</div>
          <button onClick={() => gotoPage((meta?.currentPage ?? 1) + 1)} disabled={!meta?.hasNextPage} className="rounded-xl border px-3 py-1.5 disabled:opacity-50">
            Siguiente →
          </button>
        </div>
      </div>
    </main>
  );
}
