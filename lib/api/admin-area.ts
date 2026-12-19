import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";
import type { ApiMeta } from "@/lib/types";

export interface Area {
  _id: string;
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AreaPayload {
  name: string;
  city: string;
  description?: string;
  isActive?: boolean;
}

export interface AreaQueryParams {
  search?: string;
  city?: string;
  isActive?: string;
  page?: number;
  limit?: number;
}

export interface AreaListResponse {
  items: Area[];
  meta: ApiMeta;
}

async function requireToken(): Promise<string> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again to manage service areas.");
  }
  return token;
}

export async function getAllAreas(
  params?: AreaQueryParams,
): Promise<AreaListResponse> {
  const token = await requireToken();
  const query = new URLSearchParams();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        query.append(key, String(value));
      }
    });
  }

  const qs = query.toString();
  const res = await apiClient<Area[]>(qs ? `/areas?${qs}` : "/areas", {
    token,
  });

  const items = Array.isArray(res.data) ? res.data : [];

  return {
    items,
    meta: res.meta ?? {
      page: 1,
      limit: 100,
      total: items.length,
      totalPages: 1,
    },
  };
}

export async function getActiveAreas(): Promise<Area[]> {
  const res = await apiClient<Area[]>("/areas/active");
  return Array.isArray(res.data) ? res.data : [];
}

export async function getAreaById(id: string): Promise<Area> {
  const res = await apiClient<Area>(`/areas/${id}`);
  return res.data;
}

export async function createArea(data: AreaPayload): Promise<Area> {
  const token = await requireToken();
  const res = await apiClient<Area>("/areas", {
    method: "POST",
    token,
    body: data,
  });
  return res.data;
}

export async function updateArea(
  id: string,
  data: Partial<AreaPayload>,
): Promise<Area> {
  const token = await requireToken();
  const res = await apiClient<Area>(`/areas/${id}`, {
    method: "PATCH",
    token,
    body: data,
  });
  return res.data;
}

export async function deleteArea(id: string) {
  const token = await requireToken();
  return apiClient<Area>(`/areas/${id}`, {
    method: "DELETE",
    token,
  });
}
