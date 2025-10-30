"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/authStore";

/* =========================
   CONFIGURACIÓN RÁPIDA
========================= */
const VET_NAME = "VetCare CR"; // Cambia aquí el nombre de tu clínica

/* =========================
   COMPONENTE MENU HAMBURGER
========================= */
function MenuHamburger({
  label,
  items,
}: {
  label: string;
  items: { href: string; text: string }[];
}) {
  return (
    <div className="relative group">
      <button
        className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
        aria-haspopup="true"
        aria-expanded="false"
      >
        {/* Ícono hamburger */}
        <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-90" aria-hidden>
          <path
            d="M3 6h18M3 12h18M3 18h18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span>{label}</span>
      </button>

      {/* Menú desplegable visible al pasar el mouse */}
      <div className="invisible absolute left-0 z-20 mt-2 w-44 translate-y-1 rounded-xl border border-white/15 bg-black/70 p-2 opacity-0 backdrop-blur transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        {items.map((it) => (
          <a
            key={it.href}
            href={it.href}
            className="block rounded-lg px-3 py-2 text-sm text-white/90 hover:bg-white/10"
          >
            {it.text}
          </a>
        ))}
      </div>
    </div>
  );
}

/* =========================
   PÁGINA PRINCIPAL
========================= */
export default function DashboardPage() {
  const router = useRouter();
  const { user, getProfile, logout, token } = useAuthStore();

  useEffect(() => {
    if (!user && token) {
      getProfile();
    }
  }, [user, token, getProfile]);

  const onLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/60 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          {/* Nombre de la clínica */}
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-600/90">
              <svg viewBox="0 0 24 24" className="size-4 text-white" aria-hidden>
                <path
                  d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm leading-none text-white/60">Clínica veterinaria</p>
              <h1 className="text-lg font-semibold">{VET_NAME}</h1>
            </div>
          </div>

          {/* Menús */}
          <nav className="hidden items-center gap-3 md:flex">
            <MenuHamburger
              label="Usuarios"
              items={[
                { href: "/users", text: "Ver usuarios" },
                { href: "/users/new", text: "Nuevo usuario" },
              ]}
            />
            <MenuHamburger
              label="Propietarios"
              items={[
                { href: "/owners", text: "Ver propietarios" },
                { href: "/owners/new", text: "Nuevo propietario" },
              ]}
            />
            <MenuHamburger
              label="Pacientes"
              items={[
                { href: "/patients", text: "Ver pacientes" },
                { href: "/patients/new", text: "Nuevo paciente" },
              ]}
            />
          </nav>

          {/* Botón de cerrar sesión */}
          <button
            onClick={onLogout}
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium hover:bg-white/10"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* ===== SIN CONTENIDO CENTRAL ===== */}
      <main className="flex flex-1 items-center justify-center text-white/30">
        <p>Panel principal</p>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-white/10 bg-black/70 backdrop-blur">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-6 md:grid-cols-3">
          {/* Nombre de la clínica */}
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-600/90">
              <svg viewBox="0 0 24 24" className="size-4 text-white" aria-hidden>
                <path
                  d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm leading-none text-white/60">Clínica veterinaria</p>
              <h2 className="text-base font-semibold">{VET_NAME}</h2>
            </div>
          </div>

          {/* Nombre del doctor */}
          <p className="text-sm text-white/70 md:text-center">
            Doctor/a:{" "}
            <span className="text-white/90">
              {user?.nombre ?? user?.name ?? "-"}
            </span>
          </p>

          {/* Contacto */}
          <p className="text-sm text-white/70 md:text-right">
            {user?.telefono && <span className="mr-3">📞 {user.telefono}</span>}
            {user?.email && <span>✉️ {user.email}</span>}
          </p>
        </div>
      </footer>
    </div>
  );
}
