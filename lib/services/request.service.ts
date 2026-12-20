import { apiClient } from "@/lib/apiClient";
import { notifyNotificationsRefresh } from "@/lib/api/notifications";
import type { PaymentStatus, ProcessingStatus, RequestStatus } from "@/lib/types";

export interface RequestLineItem {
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

export interface RequestStatusLog {
  status: RequestStatus;
  changedBy: string;
  role: "CUSTOMER" | "OPERATOR" | "ADMIN";
  note?: string;
  timestamp: string;
}

export interface RequestAssignmentLog {
  operatorId:
    | string
    | {
        _id: string;
        name?: string;
        email?: string;
        phone?: string;
      };
  assignedBy?:
    | string
    | {
        _id: string;
        name?: string;
        email?: string;
        role?: string;
      }
    | null;
  method: "AUTO" | "MANUAL";
  note?: string;
  assignedAt: string;
}

export interface CollectionRequestRecord {
  _id: string;
  requestNumber: string;
  customerId: string | { _id: string; name?: string; email?: string; phone?: string };
  operatorId?: string | { _id: string; name?: string; phone?: string } | null;
  areaId: string | { _id: string; name: string; city?: string };
  items: RequestLineItem[];
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  confirmedPickupDate?: string;
  confirmedTimeSlot?: string;
  instructions?: string;
  collectionNotes?: string;
  collectionProofImages: string[];
  rejectionReason?: string;
  cancellationReason?: string;
  estimatedFee: number;
  finalFee: number;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  statusHistory: RequestStatusLog[];
  assignmentHistory?: RequestAssignmentLog[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePickupRequestPayload {
  items: {
    categoryId: string;
    estimatedWeightKg: number;
    description?: string;
    wasteImageUrl?: string;
  }[];
  areaId: string;
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
}

export async function createPickupRequest(
  payload: CreatePickupRequestPayload,
  token: string,
): Promise<CollectionRequestRecord> {
  const res = await apiClient<CollectionRequestRecord>("/requests", {
    method: "POST",
    token,
    body: payload,
  });
  notifyNotificationsRefresh();
  return res.data;
}

export async function getMyRequests(
  token: string,
  params?: { status?: string; paymentStatus?: string; sort?: string; page?: string; limit?: string },
) {
  const query = params
    ? new URLSearchParams(
        Object.entries(params).filter((entry): entry is [string, string] =>
          Boolean(entry[1]),
        ),
      ).toString()
    : "";
  return apiClient<CollectionRequestRecord[]>(
    query ? `/requests?${query}` : "/requests",
    { token },
  );
}

export async function getRequestById(id: string, token: string) {
  const res = await apiClient<CollectionRequestRecord>(`/requests/${id}`, {
    token,
  });
  return res.data;
}

export async function cancelRequest(
  id: string,
  token: string,
  cancellationReason?: string,
) {
  const res = await apiClient<CollectionRequestRecord>(
    `/requests/${id}/cancel`,
    {
      method: "PATCH",
      token,
      body: cancellationReason ? { cancellationReason } : {},
    },
  );
  notifyNotificationsRefresh();
  return res.data;
}
