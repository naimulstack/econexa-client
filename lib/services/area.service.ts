import { apiClient } from "@/lib/apiClient";

export interface AreaItem {
  _id: string;
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getActiveAreas(): Promise<AreaItem[]> {
  const res = await apiClient<AreaItem[]>("/areas/active");
  return res.data;
}
