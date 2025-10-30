import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE,
  timeout: 15000,
});

// Adjunta el token (si existe) en cada request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// (Opcional) manejo simple de 401 para depurar
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) {
      // aquí podrías redirigir a /login si quieres
      // window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
