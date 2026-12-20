import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";
import type { ApiMeta } from "@/lib/types";

export interface CreateOperatorPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  assignedAreaId?: string;
}

export interface Operator {
  _id: string;
  authUserId: string;
  name: string;
  email: string;
  phone?: string;
  role: "OPERATOR";
  isActive: boolean;
  assignedAreaId?: { _id: string; name: string; city?: string } | null;
  pendingWorkload?: number;
  assignedRequestCount?: number;
  createdAt: string;
}

export interface OperatorStats {
  totalOperators: number;
  totalActiveOperators: number;
  totalInactiveOperators: number;
}

export interface OperatorListResponse {
  items: Operator[];
  stats: OperatorStats;
  meta: ApiMeta;
}

async function requireToken(): Promise<string> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again to manage operators.");
  }
  return token;
}

export const getAdminOperators = async (params?: {
  search?: string;
  isActive?: string;
  areaId?: string;
  page?: number;
  limit?: number;
}): Promise<OperatorListResponse> => {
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
  const res = await apiClient<{ items: Operator[]; stats: OperatorStats }>(
    qs ? `/operators?${qs}` : "/operators",
    { token },
  );

  const items = res.data?.items ?? [];
  const stats = res.data?.stats ?? {
    totalOperators: items.length,
    totalActiveOperators: items.filter((o) => o.isActive).length,
    totalInactiveOperators: items.filter((o) => !o.isActive).length,
  };

  return {
    items,
    stats,
    meta: res.meta ?? {
      page: 1,
      limit: 20,
      total: items.length,
      totalPages: 1,
    },
  };
};

export const createOperator = async (
  payload: CreateOperatorPayload,
): Promise<Operator> => {
  const token = await requireToken();
  const res = await apiClient<Operator>("/operators", {
    method: "POST",
    token,
    body: payload,
  });
  return res.data;
};

export const updateOperator = async (
  id: string,
  payload: {
    name?: string;
    phone?: string;
    isActive?: boolean;
    assignedAreaId?: string | null;
  },
): Promise<Operator> => {
  const token = await requireToken();
  const res = await apiClient<Operator>(`/operators/${id}`, {
    method: "PATCH",
    token,
    body: payload,
  });
  return res.data;
};

export const deleteOperator = async (id: string) => {
  const token = await requireToken();
  return apiClient<Operator>(`/operators/${id}`, {
    method: "DELETE",
    token,
  });
};
