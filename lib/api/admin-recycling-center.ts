import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";

export interface Area {
  _id: string;
  name: string;
  isActive: boolean;
}

export interface Category {
  _id: string;
  name: string;
  isActive: boolean;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  address: string;
  areaId: string | Area;
  contactPhone?: string;
  acceptedCategoryIds: (string | Category)[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCenterPayload {
  name: string;
  address: string;
  areaId: string;
  contactPhone?: string;
  acceptedCategoryIds: string[];
  isActive: boolean;
}

export type UpdateCenterPayload = Partial<CreateCenterPayload>;

export interface CenterQueryParams {
  search?: string;
  areaId?: string;
  categoryId?: string;
  isActive?: string;
  sort?: "newest" | "oldest" | "name_asc";
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CenterListResponse {
  items: RecyclingCenter[];
  meta: PaginationMeta;
}

async function requireToken(): Promise<string> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again to manage recycling centers.");
  }
  return token;
}

export const getAllRecyclingCenters = async (
  params: CenterQueryParams = {},
): Promise<CenterListResponse> => {
  const token = await requireToken();
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.append(key, String(value));
    }
  });

  const qs = query.toString();
  const res = await apiClient<
    RecyclingCenter[] | { items: RecyclingCenter[]; meta?: PaginationMeta }
  >(qs ? `/recycling-centers?${qs}` : "/recycling-centers", { token });

  if (Array.isArray(res.data)) {
    return {
      items: res.data,
      meta: res.meta ?? {
        page: 1,
        limit: res.data.length || 10,
        total: res.data.length,
        totalPages: 1,
      },
    };
  }

  return {
    items: res.data?.items ?? [],
    meta: res.data?.meta ??
      res.meta ?? {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 1,
      },
  };
};

export const getRecyclingCenterById = async (
  id: string,
): Promise<RecyclingCenter> => {
  const token = await requireToken();
  const res = await apiClient<RecyclingCenter>(`/recycling-centers/${id}`, {
    token,
  });
  return res.data;
};

export const createRecyclingCenter = async (
  data: CreateCenterPayload,
): Promise<RecyclingCenter> => {
  const token = await requireToken();
  const res = await apiClient<RecyclingCenter>("/recycling-centers", {
    method: "POST",
    token,
    body: data,
  });
  return res.data;
};

export const updateRecyclingCenter = async (
  id: string,
  data: UpdateCenterPayload,
): Promise<RecyclingCenter> => {
  const token = await requireToken();
  const res = await apiClient<RecyclingCenter>(`/recycling-centers/${id}`, {
    method: "PATCH",
    token,
    body: data,
  });
  return res.data;
};

export const deleteRecyclingCenter = async (id: string): Promise<void> => {
  const token = await requireToken();
  await apiClient<RecyclingCenter>(`/recycling-centers/${id}`, {
    method: "DELETE",
    token,
  });
};

export const getActiveAreas = async (): Promise<Area[]> => {
  const res = await apiClient<Area[]>("/areas/active");
  return Array.isArray(res.data) ? res.data : [];
};

export const getActiveCategories = async (): Promise<Category[]> => {
  const res = await apiClient<Category[]>("/categories/active");
  return Array.isArray(res.data) ? res.data : [];
};
