import { apiClient } from "@/lib/apiClient";

export interface CategoryItem {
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

export async function getActiveCategories(): Promise<CategoryItem[]> {
  const res = await apiClient<CategoryItem[]>("/categories/active");
  return res.data;
}

export async function getCategoryById(id: string): Promise<CategoryItem> {
  const res = await apiClient<CategoryItem>(`/categories/${id}`);
  return res.data;
}
