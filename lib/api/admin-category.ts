import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";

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

export interface CategoryMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CategoryListResponse {
  items: Category[];
  meta: CategoryMeta;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: CategoryMeta;
}

const getHeaders = async () => {
  const token = await getAuthToken();

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getAdminCategories = async (params?: {
  search?: string;
  isActive?: string;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<CategoryListResponse> => {
  const headers = await getHeaders();

  const response = await apiClient.get<ApiResponse<Category[]>>(
    "/categories/",
    {
      headers,
      params,
    },
  );

  return {
    items: response.data.data,
    meta: response.data.meta || {
      page: 1,
      limit: 20,
      total: response.data.data.length,
      totalPages: 1,
    },
  };
};

export const createCategory = async (payload: CategoryPayload) => {
  const headers = await getHeaders();

  const response = await apiClient.post<ApiResponse<Category>>(
    "/categories/",
    payload,
    { headers },
  );

  return response.data.data;
};

export const updateCategory = async (
  id: string,
  payload: Partial<CategoryPayload>,
) => {
  const headers = await getHeaders();

  const response = await apiClient.patch<ApiResponse<Category>>(
    `/categories/${id}`,
    payload,
    { headers },
  );

  return response.data.data;
};

export const deleteCategory = async (id: string) => {
  const headers = await getHeaders();

  const response = await apiClient.delete<ApiResponse<Category>>(
    `/categories/${id}`,
    { headers },
  );

  return response.data;
};