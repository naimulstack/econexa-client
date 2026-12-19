import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";
import type { ApiMeta } from "@/lib/types";

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  acceptedExamples: string[];
  pricePerKg: number;
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryPayload {
  name: string;
  description: string;
  acceptedExamples: string[];
  pricePerKg: number;
  imageUrl: string;
  isActive?: boolean;
}

export interface CategoryListResponse {
  items: Category[];
  meta: ApiMeta;
}

async function requireToken(): Promise<string> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again to manage categories.");
  }
  return token;
}

export const getAdminCategories = async (params?: {
  search?: string;
  isActive?: string;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<CategoryListResponse> => {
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
  const res = await apiClient<Category[]>(
    qs ? `/categories?${qs}` : "/categories",
    { token },
  );

  const items = Array.isArray(res.data) ? res.data : [];

  return {
    items,
    meta: res.meta ?? {
      page: 1,
      limit: 20,
      total: items.length,
      totalPages: 1,
    },
  };
};

export const createCategory = async (
  payload: CategoryPayload,
): Promise<Category> => {
  const token = await requireToken();
  const res = await apiClient<Category>("/categories", {
    method: "POST",
    token,
    body: payload,
  });
  return res.data;
};

export const updateCategory = async (
  id: string,
  payload: Partial<CategoryPayload>,
): Promise<Category> => {
  const token = await requireToken();
  const res = await apiClient<Category>(`/categories/${id}`, {
    method: "PATCH",
    token,
    body: payload,
  });
  return res.data;
};

export const deleteCategory = async (id: string) => {
  const token = await requireToken();
  return apiClient<Category>(`/categories/${id}`, {
    method: "DELETE",
    token,
  });
};
