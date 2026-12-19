import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";
import type { ApiMeta, UserRole } from "@/lib/types";

export interface AdminUserItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl?: string;
  assignedAreaId?: { _id: string; name: string } | null;
  createdAt: string;
}

export interface GetUsersParams {
  search?: string;
  role?: string;
  page?: number;
  limit?: number;
}

async function requireToken(): Promise<string> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again to manage users.");
  }
  return token;
}

export async function getAllUsers(params: GetUsersParams = {}): Promise<{
  users: AdminUserItem[];
  meta?: ApiMeta;
}> {
  const token = await requireToken();
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== "ALL") {
      query.append(key, String(value));
    }
  });

  const qs = query.toString();
  const res = await apiClient<AdminUserItem[]>(
    qs ? `/users?${qs}` : "/users",
    { token },
  );

  return {
    users: res.data,
    meta: res.meta,
  };
}

export async function updateUserRole(
  userId: string,
  role: UserRole,
): Promise<AdminUserItem> {
  const token = await requireToken();
  const res = await apiClient<AdminUserItem>(`/users/${userId}/role`, {
    method: "PATCH",
    token,
    body: { role },
  });

  return res.data;
}
