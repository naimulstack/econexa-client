
import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";

// ==========================================
// TYPES
// ==========================================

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

export interface UpdateCenterPayload extends Partial<CreateCenterPayload> {}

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

// ==========================================
// AUTH HEADERS
// ==========================================

const getHeaders = async () => {
  const token = await getAuthToken();

  return {
    Authorization: `Bearer ${token}`,
  };
};

// ==========================================
// RESPONSE HANDLER
// ==========================================

const extractData = <T>(response: any): T => {
  return response?.data?.data ?? response?.data;
};

// ==========================================
// GET ALL RECYCLING CENTERS
// ==========================================

export const getAllRecyclingCenters = async (
  params: CenterQueryParams = {},
): Promise<CenterListResponse> => {
  const headers = await getHeaders();

  const response = await apiClient.get("/recycling-centers", {
    headers,
    params,
  });

  const result = extractData<any>(response);

  if (Array.isArray(result)) {
    return {
      items: result,
      meta: {
        page: 1,
        limit: result.length,
        total: result.length,
        totalPages: 1,
      },
    };
  }

  return {
    items: result?.items ?? [],
    meta: result?.meta ?? {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
  };
};

// ==========================================
// GET SINGLE RECYCLING CENTER
// ==========================================

export const getRecyclingCenterById = async (
  id: string,
): Promise<RecyclingCenter> => {
  const headers = await getHeaders();

  const response = await apiClient.get(
    `/recycling-centers/${id}`,
    { headers },
  );

  return extractData<RecyclingCenter>(response);
};

// ==========================================
// CREATE RECYCLING CENTER
// ==========================================

export const createRecyclingCenter = async (
  data: CreateCenterPayload,
): Promise<RecyclingCenter> => {
  const headers = await getHeaders();

  const response = await apiClient.post(
    "/recycling-centers",
    data,
    { headers },
  );

  return extractData<RecyclingCenter>(response);
};

// ==========================================
// UPDATE RECYCLING CENTER
// ==========================================

export const updateRecyclingCenter = async (
  id: string,
  data: UpdateCenterPayload,
): Promise<RecyclingCenter> => {
  const headers = await getHeaders();

  const response = await apiClient.patch(
    `/recycling-centers/${id}`,
    data,
    { headers },
  );

  return extractData<RecyclingCenter>(response);
};

// ==========================================
// DELETE RECYCLING CENTER
// ==========================================

export const deleteRecyclingCenter = async (
  id: string,
): Promise<void> => {
  const headers = await getHeaders();

  await apiClient.delete(
    `/recycling-centers/${id}`,
    { headers },
  );
};

// ==========================================
// GET ACTIVE AREAS
// ==========================================

export const getActiveAreas = async (): Promise<Area[]> => {
  const headers = await getHeaders();

  const response = await apiClient.get("/areas/active", {
    headers,
  });

  const result = extractData<any>(response);

  return Array.isArray(result) ? result : result?.items ?? [];
};

// ==========================================
// GET ACTIVE CATEGORIES
// ==========================================

export const getActiveCategories = async (): Promise<Category[]> => {
  const headers = await getHeaders();

  const response = await apiClient.get("/categories/active", {
    headers,
  });

  const result = extractData<any>(response);

  return Array.isArray(result) ? result : result?.items ?? [];
};
