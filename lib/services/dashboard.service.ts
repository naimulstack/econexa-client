import { apiClient } from "@/lib/apiClient";
import type { PaymentStatus, ProcessingStatus, RequestStatus } from "@/lib/types";

export interface CustomerDashboardSummary {
  totalRequests: number;
  pendingRequests: number;
  scheduledRequests: number;
  completedRequests: number;
  totalWasteCollected: number;
  totalAmountPaid: number;
}

export interface DashboardRequestItem {
  categoryId: string;
  categoryNameSnapshot: string;
  unitPriceSnapshot: number;
  estimatedWeightKg: number;
  actualWeightKg: number;
  processingStatus: ProcessingStatus;
}

export interface RecentCollectionRequest {
  _id: string;
  requestNumber: string;
  items: DashboardRequestItem[];
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  estimatedFee: number;
  finalFee: number;
  createdAt: string;
  preferredDate: string;
}

export interface MonthlyWasteStat {
  year: number;
  month: number;
  totalWaste: number;
}

export interface CategoryWasteStat {
  category: string;
  totalWeight: number;
}

export async function getCustomerDashboardSummary(
  token: string,
): Promise<CustomerDashboardSummary> {
  const res = await apiClient<CustomerDashboardSummary>(
    "/dashboard/customer/summary",
    { token },
  );
  return res.data;
}

export async function getCustomerRecentRequests(
  token: string,
): Promise<RecentCollectionRequest[]> {
  const res = await apiClient<RecentCollectionRequest[]>(
    "/dashboard/customer/recent-requests",
    { token },
  );
  return res.data;
}

export async function getCustomerMonthlyWaste(
  token: string,
): Promise<MonthlyWasteStat[]> {
  const res = await apiClient<MonthlyWasteStat[]>(
    "/dashboard/customer/monthly-waste",
    { token },
  );
  return res.data;
}

export async function getCustomerCategoryStats(
  token: string,
): Promise<CategoryWasteStat[]> {
  const res = await apiClient<CategoryWasteStat[]>(
    "/dashboard/customer/category-stats",
    { token },
  );
  return res.data;
}
