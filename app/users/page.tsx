"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";

type User = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  createdAt?: string | null;
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalUsers: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit?: number;
};

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  async function fetchUsers(p = page) {
    try {
      setLoading(true);
      setErr(null);
      const res = await api.get("/users", { params: { page: p, limit } });
      const payload = res.data || {};
      const list: User[] =
        Array.isArray(payload.data) ? payload.data :
        Array.isArray(payload.users) ? payload.users : [];
      setUsers(list);
      setPagination(payload.pagination ?? null);
    } catch (e: any) {
      setErr(e?.response?.data?.message || "No se pudo cargar la lista.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nextPage = () => {
    if (!pagination?.hasNextPage) return;
    const p = (pagination?.currentPage || page) + 1;
    setPage(p);
    fetchUsers(p);
  };

  const prevPage = () => {
    if (!pagination?.hasPrevPage) return;
    const p = (pagination?.currentPage || page) - 1;
    setPage(p);
    fetchUsers(p);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* Encabezado con botón de volver */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/dashboard")}
            className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
          >
            ← Volver al menú principal
          </button>
          <h1 className="text-2xl font-bold">Usuarios</h1>
        </div>

        <Link
          href="/users/new"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
        >
          Nuevo usuario
        </Link>
      </div>

      {/* Estados */}
      {loading && (
        <div className="rounded-xl border bg-white/5 p-6 text-sm text-gray-300">
          Cargando usuarios…
        </div>
      )}

      {err && !loading && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {err}
        </div>
      )}

      {!loading && !err && users.length === 0 && (
        <div className="rounded-xl border bg-white/5 p-6 text-sm text-gray-300">
          No hay usuarios registrados.
        </div>
      )}

      {!loading && !err && users.length > 0 && (
        <div className="overflow-hidden rounded-xl border">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-white/5">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Nombre</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Teléfono</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Creado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/5">
                  <td className="px-4 py-3 text-sm text-gray-300">{u.id}</td>
                  <td className="px-4 py-3 text-sm">{u.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-300">{u.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-300">{u.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-sm text-gray-300">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pagination && (
            <div className="flex items-center justify-between bg-white/5 px-4 py-3 text-sm">
              <span className="text-gray-300">
                Página {pagination.currentPage} de {pagination.totalPages} · Total:{" "}
                {pagination.totalUsers}
              </span>
              <div className="space-x-2">
                <button
                  onClick={prevPage}
                  disabled={!pagination.hasPrevPage}
                  className="rounded-lg border px-3 py-1.5 disabled:opacity-50"
                >
                  Anterior
                </button>
                <button
                  onClick={nextPage}
                  disabled={!pagination.hasNextPage}
                  className="rounded-lg border px-3 py-1.5 disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
