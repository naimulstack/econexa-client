import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";
import { notifyNotificationsRefresh } from "@/lib/api/notifications";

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

export interface AdminRequestOperator {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  assignedAreaId?: {
    _id: string;
    name: string;
    city?: string;
  } | null;
  pendingWorkload?: number;
}

export interface AdminRequestStatusLog {
  status: string;
  changedBy:
    | string
    | { _id: string; name?: string; email?: string; role?: string };
  role: string;
  note?: string;
  timestamp: string;
}

export interface AdminRequestAssignmentLog {
  operatorId:
    | string
    | { _id: string; name?: string; email?: string; phone?: string };
  assignedBy?:
    | string
    | { _id: string; name?: string; email?: string; role?: string }
    | null;
  method: "AUTO" | "MANUAL";
  note?: string;
  assignedAt: string;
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

  operatorId?: AdminRequestOperator | null;

  areaId: {
    _id: string;
    name: string;
    city?: string;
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

  statusHistory?: AdminRequestStatusLog[];
  assignmentHistory?: AdminRequestAssignmentLog[];

  createdAt: string;
  updatedAt: string;
}

// ==========================================
// PAGINATION RESPONSE
// ==========================================

export interface AdminRequestStats {
  total: number;
  unassigned: number;
  assigned: number;
}

export interface AdminRequestResponse {
  requests: AdminRequest[];

  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };

  stats?: AdminRequestStats;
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
  assignment?: "all" | "assigned" | "unassigned";
  operatorId?: string;
  areaId?: string;
  sort?: "newest" | "oldest" | "preferredDate";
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
    if (value !== undefined && value !== "" && value !== "all") {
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
  notifyNotificationsRefresh();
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
  notifyNotificationsRefresh();
  return res.data;
};

// ==========================================
// ASSIGN / REASSIGN OPERATOR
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
  notifyNotificationsRefresh();
  return res.data;
};

// ==========================================
// CONFIRM PAYMENT
// ==========================================

export const verifyPayment = async (
  id: string,
  paymentMethod?: string,
): Promise<AdminRequest> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<AdminRequest>(
    `/admin/requests/${id}/verify-payment`,
    {
      method: "PATCH",
      token,
      body: paymentMethod ? { paymentMethod } : {},
    },
  );
  notifyNotificationsRefresh();
  return res.data;
};
