import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";
import type { UserRole } from "@/lib/types";

export interface OperatorAssignedArea {
  _id: string;
  name: string;
  city?: string;
}

export interface OperatorProfile {
  _id: string;
  authUserId: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  assignedAreaId?: OperatorAssignedArea | string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateOperatorProfilePayload {
  name?: string;
  phone?: string;
  avatarUrl?: string;
}

async function requireToken(): Promise<string> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again to manage your profile.");
  }
  return token;
}

export async function getMyOperatorProfile(): Promise<OperatorProfile> {
  const token = await requireToken();
  const res = await apiClient<OperatorProfile>("/users/me", { token });
  return res.data;
}

export async function updateMyOperatorProfile(
  data: UpdateOperatorProfilePayload,
): Promise<OperatorProfile> {
  const token = await requireToken();
  const res = await apiClient<OperatorProfile>("/users/me", {
    method: "PATCH",
    token,
    body: data,
  });
  return res.data;
}

export async function uploadMyProfilePicture(
  file: File,
): Promise<OperatorProfile> {
  const token = await requireToken();
  const formData = new FormData();
  formData.append("profilePicture", file);

  const res = await apiClient<OperatorProfile>("/users/me/profile-picture", {
    method: "POST",
    token,
    body: formData,
  });
  return res.data;
}
