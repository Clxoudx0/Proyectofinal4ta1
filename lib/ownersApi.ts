import api from "./api";

export type Owner = {
  id: number;
  name?: string;      // aceptamos ambos para compatibilidad
  nombre?: string;
  email: string;
  phone?: string | null;
  telefono?: string | null;
  address?: string | null;
  direccion?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type Paginated<T> = {
  data: T[];
  pagination: {
    currentPage: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
};

export async function listOwners(params: {
  page?: number;
  pageSize?: number;
  q?: string;
}) {
  const res = await api.get("/owners", { params });
  return res.data as Paginated<Owner>;
}

export async function getOwner(id: number) {
  const res = await api.get(`/owners/${id}`);
  return res.data.data as Owner;
}

export async function createOwner(payload: {
  nombre?: string;
  name?: string;
  email: string;
  telefono?: string;
  phone?: string;
  direccion?: string;
  address?: string;
}) {
  // normalizamos claves
  const body = {
    nombre: payload.nombre ?? payload.name,
    email: payload.email,
    telefono: payload.telefono ?? payload.phone,
    direccion: payload.direccion ?? payload.address,
  };
  const res = await api.post("/owners", body);
  return res.data.data as Owner;
}

export async function updateOwner(
  id: number,
  payload: {
    nombre?: string;
    name?: string;
    email: string;
    telefono?: string;
    phone?: string;
    direccion?: string;
    address?: string;
  }
) {
  const body = {
    nombre: payload.nombre ?? payload.name,
    email: payload.email,
    telefono: payload.telefono ?? payload.phone,
    direccion: payload.direccion ?? payload.address,
  };
  const res = await api.put(`/owners/${id}`, body);
  return res.data.data as Owner;
}

export async function deleteOwner(id: number) {
  const res = await api.delete(`/owners/${id}`);
  return res.data as { success: boolean; message: string };
}
