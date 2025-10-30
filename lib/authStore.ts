import { create } from "zustand";
import api from "./api";

interface User {
  name: string;
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
}

interface ValidationError {
  field: string;
  message: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  errors: ValidationError[] | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: {
    nombre: string;
    email: string;
    telefono: string;
    password: string;
  }) => Promise<boolean>;
  getProfile: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  loading: false,
  error: null,
  errors: null,

  login: async (email, password) => {
    try {
      set({ loading: true, error: null, errors: null });
      const res = await api.post("/auth/login", { email, password });
      const { user, token } = res.data.data;

      localStorage.setItem("token", token);
      // Cookie para middleware
      document.cookie = `token=${token}; Path=/; Max-Age=${60 * 60 * 24}; SameSite=Lax`;

      set({ user, token, loading: false, error: null, errors: null });
      return true;
    } catch (err: any) {
      const apiMsg = err?.response?.data?.message || "Error al iniciar sesión";
      const apiErrors = err?.response?.data?.errors;
      set({
        loading: false,
        error: apiMsg,
        errors: Array.isArray(apiErrors)
          ? apiErrors.map((e: any) => ({
              field: e.field || e.param || e.path || "general",
              message: e.message || e.msg || String(e),
            }))
          : null,
      });
      return false;
    }
  },

  register: async (data) => {
    try {
      set({ loading: true, error: null, errors: null });

      // Sanitizar rápido en cliente (evitamos validaciones tontas)
      const payload = {
        nombre: data.nombre.trim(),
        email: data.email.trim(),
        telefono: data.telefono.trim(),
        password: data.password, // backend valida complejidad
      };

      const res = await api.post("/auth/register", payload);
      const { user, token } = res.data.data;

      localStorage.setItem("token", token);
      document.cookie = `token=${token}; Path=/; Max-Age=${60 * 60 * 24}; SameSite=Lax`;

      set({ user, token, loading: false, error: null, errors: null });
      return true;
    } catch (err: any) {
      const apiMsg =
        err?.response?.data?.message || "Error al registrar usuario";
      const apiErrors = err?.response?.data?.errors; // [{field/message}] desde tu middleware/validation.js
      set({
        loading: false,
        error: apiMsg,
        errors: Array.isArray(apiErrors)
          ? apiErrors.map((e: any) => ({
              field: e.field || e.param || e.path || "general",
              message: e.message || e.msg || String(e),
            }))
          : null,
      });
      return false;
    }
  },

  getProfile: async () => {
    try {
      const res = await api.get("/auth/profile");
      set({ user: res.data.data });
    } catch (err) {
      console.error("Error al obtener perfil:", err);
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    document.cookie = "token=; Path=/; Max-Age=0; SameSite=Lax";
    set({ user: null, token: null, error: null, errors: null });
  },
}));
