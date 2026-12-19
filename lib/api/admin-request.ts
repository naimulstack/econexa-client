
import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";

// ==========================================
// TYPES
// ==========================================

export interface AdminRequestItem {
  categoryId: string;
  categoryNameSnapshot: string;
  unitPriceSnapshot: number;
  estimatedWeightKg: number;
  description?: string;
  wasteImageUrl?: string;
  actualWeightKg: number;
  itemFinalFee: number;
  processingStatus: string;
}

export interface AdminRequest {
  _id: string;
  requestNumber: string;

  customerId: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  } | null;

  operatorId?: {
    _id: string;
    name: string;
    email: string;
  } | null;

  areaId: {
    _id: string;
    name: string;
  } | null;

  items: AdminRequestItem[];

  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;

  instructions?: string;

  estimatedFee: number;
  finalFee: number;

  status: string;
  paymentStatus: string;

  rejectionReason?: string;

  createdAt: string;
  updatedAt: string;
}

// ==========================================
// PAGINATION RESPONSE
// ==========================================

export interface AdminRequestResponse {
  requests: AdminRequest[];

  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ==========================================
// FILTERS
// ==========================================

export interface RequestFilters {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  paymentStatus?: string;
  sort?: string;
}

// ==========================================
// TOKEN
// ==========================================

async function getAuthTokenOrThrow(): Promise<string> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Please sign in again to manage requests.");
  }

  return token;
}

// ==========================================
// GET ALL REQUESTS
// ==========================================

export const getAllRequests = async (
  filters: RequestFilters = {},
): Promise<AdminRequestResponse> => {
  const token = await getAuthTokenOrThrow();

  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.append(key, String(value));
    }
  });

  const query = params.toString();

  const res = await apiClient<AdminRequestResponse>(
    query ? `/admin/requests?${query}` : "/admin/requests",
    { token },
  );

  return res.data;
};

// ==========================================
// GET SINGLE REQUEST
// ==========================================

export const getRequestById = async (
  id: string,
): Promise<AdminRequest> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<AdminRequest>(
    `/admin/requests/${id}`,
    { token },
  );

  return res.data;
};

// ==========================================
// APPROVE REQUEST
// ==========================================

export const approveRequest = async (
  id: string,
): Promise<AdminRequest> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<AdminRequest>(
    `/admin/requests/${id}/approve`,
    {
      method: "PATCH",
      token,
    },
  );

  return res.data;
};

// ==========================================
// REJECT REQUEST
// ==========================================

export const rejectRequest = async (
  id: string,
  rejectionReason: string,
): Promise<AdminRequest> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<AdminRequest>(
    `/admin/requests/${id}/reject`,
    {
      method: "PATCH",
      token,
      body: { rejectionReason },
    },
  );

  return res.data;
};

// ==========================================
// ASSIGN OPERATOR
// ==========================================

export const assignOperator = async (
  id: string,
  operatorId: string,
): Promise<AdminRequest> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<AdminRequest>(
    `/admin/requests/${id}/assign`,
    {
      method: "PATCH",
      token,
      body: { operatorId },
    },
  );

  return res.data;
};
