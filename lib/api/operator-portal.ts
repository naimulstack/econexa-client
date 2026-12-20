import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";
import { notifyNotificationsRefresh } from "@/lib/api/notifications";
import type {
  ApiMeta,
  PaymentStatus,
  ProcessingStatus,
  RequestStatus,
} from "@/lib/types";

export interface OperatorRequestItem {
  categoryId: string;
  categoryNameSnapshot: string;
  unitPriceSnapshot: number;
  estimatedWeightKg: number;
  description?: string;
  wasteImageUrl?: string;
  actualWeightKg: number;
  itemFinalFee: number;
  processingStatus: ProcessingStatus;
}

export interface OperatorRequest {
  _id: string;
  requestNumber: string;
  customerId?: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  } | null;
  areaId?: {
    _id: string;
    name: string;
    city?: string;
  } | null;
  items: OperatorRequestItem[];
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  confirmedPickupDate?: string;
  confirmedTimeSlot?: string;
  instructions?: string;
  collectionNotes?: string;
  collectionProofImages: string[];
  estimatedFee: number;
  finalFee: number;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OperatorDashboardData {
  summary: {
    totalAssigned: number;
    newAssigned: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWeight: number;
  };
  charts: {
    monthlyCollection: { month: string; weight: number }[];
    categoryDistribution: { name: string; value: number }[];
  };
  recentRequests: OperatorRequest[];
}

export interface ActiveRecyclingCenter {
  _id: string;
  name: string;
  address: string;
  contactPhone?: string;
  areaId?: { _id: string; name: string; city?: string } | null;
  acceptedCategoryIds?: { _id: string; name: string }[];
  isActive: boolean;
}

async function requireToken(): Promise<string> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again.");
  }
  return token;
}

export async function getOperatorDashboard(): Promise<OperatorDashboardData> {
  const token = await requireToken();
  const res = await apiClient<OperatorDashboardData>(
    "/operator-portal/dashboard",
    { token },
  );
  return res.data;
}

export async function getOperatorRequests(params?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
  sort?: string;
}): Promise<{ items: OperatorRequest[]; meta?: ApiMeta }> {
  const token = await requireToken();
  const query = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== "ALL") {
        query.append(k, String(v));
      }
    });
  }
  const qs = query.toString();
  const res = await apiClient<OperatorRequest[]>(
    qs ? `/requests/my-assigned?${qs}` : "/requests/my-assigned",
    { token },
  );
  return {
    items: Array.isArray(res.data) ? res.data : [],
    meta: res.meta,
  };
}

export async function getOperatorRequestById(id: string) {
  const token = await requireToken();
  const res = await apiClient<{
    request: OperatorRequest;
    recyclingRecords: {
      _id: string;
      categoryId: string;
      categoryNameSnapshot: string;
      actualWeightKg: number;
      recyclableWeightKg: number;
      nonRecyclableWeightKg: number;
      notes?: string;
      centerId?: { _id: string; name: string; address: string } | null;
      processingStatus: ProcessingStatus;
    }[];
  }>(`/requests/my-assigned/${id}`, { token });
  return res.data;
}

export async function confirmPickupSchedule(
  id: string,
  payload: { confirmedPickupDate: string; confirmedTimeSlot: string },
) {
  const token = await requireToken();
  const res = await apiClient<OperatorRequest>(
    `/operator-portal/requests/${id}/schedule`,
    { method: "PATCH", token, body: payload },
  );
  notifyNotificationsRefresh();
  return res.data;
}

export async function recordWasteCollection(
  id: string,
  payload: {
    items: { categoryId: string; actualWeightKg: number }[];
    collectionProofImages?: string[];
    collectionNotes?: string;
  },
) {
  const token = await requireToken();
  const res = await apiClient<OperatorRequest>(
    `/operator-portal/requests/${id}/collect`,
    { method: "PATCH", token, body: payload },
  );
  notifyNotificationsRefresh();
  return res.data;
}

export async function saveRecyclingRecord(
  requestId: string,
  payload: {
    categoryId: string;
    recyclableWeightKg: number;
    nonRecyclableWeightKg: number;
    centerId?: string | null;
    notes?: string;
  },
) {
  const token = await requireToken();
  const res = await apiClient(`/operator-portal/recycling/${requestId}`, {
    method: "POST",
    token,
    body: payload,
  });
  notifyNotificationsRefresh();
  return res.data;
}

export async function completeRecyclingRequest(requestId: string) {
  const token = await requireToken();
  const res = await apiClient<OperatorRequest>(
    `/operator-portal/recycling/${requestId}/complete`,
    { method: "PATCH", token },
  );
  notifyNotificationsRefresh();
  return res.data;
}

export async function getActiveRecyclingCenters(): Promise<
  ActiveRecyclingCenter[]
> {
  const token = await requireToken();
  const res = await apiClient<ActiveRecyclingCenter[]>(
    "/recycling-centers/active",
    { token },
  );
  return Array.isArray(res.data) ? res.data : [];
}
