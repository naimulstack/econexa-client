import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";

// ==========================================
// TYPES
// ==========================================

export type NotificationType =
  | "NEW_REQUEST"
  | "REQUEST_SUBMITTED"
  | "REQUEST_APPROVED"
  | "REQUEST_REJECTED"
  | "REQUEST_CANCELLED"
  | "PICKUP_ASSIGNED"
  | "PICKUP_SCHEDULED"
  | "WASTE_COLLECTED"
  | "PAYMENT_COMPLETED"
  | "RECYCLING_COMPLETED";

export interface NotificationRelatedRequest {
  _id: string;
  requestNumber?: string;
  status?: string;
}

export interface AppNotification {
  _id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedRequestId?: NotificationRelatedRequest | string | null;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  unreadCount: number;
}

export interface NotificationListResult {
  items: AppNotification[];
  meta: NotificationListMeta;
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  filter?: "all" | "unread";
}

// ==========================================
// TOKEN
// ==========================================

async function getAuthTokenOrThrow(): Promise<string> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Please sign in again to view notifications.");
  }

  return token;
}

// ==========================================
// GET MY NOTIFICATIONS
// ==========================================

export const getMyNotifications = async (
  filters: NotificationFilters = {},
): Promise<NotificationListResult> => {
  const token = await getAuthTokenOrThrow();

  const params = new URLSearchParams();

  if (filters.page) params.append("page", String(filters.page));
  if (filters.limit) params.append("limit", String(filters.limit));
  if (filters.filter && filters.filter !== "all") {
    params.append("filter", filters.filter);
  }

  const query = params.toString();

  const res = await apiClient<AppNotification[]>(
    query ? `/notifications?${query}` : "/notifications",
    { token },
  );

  const meta = res.meta as
    | (NotificationListMeta & { unreadCount?: number })
    | undefined;

  return {
    items: res.data ?? [],
    meta: {
      page: meta?.page ?? 1,
      limit: meta?.limit ?? filters.limit ?? 20,
      total: meta?.total ?? res.data?.length ?? 0,
      totalPages: meta?.totalPages ?? 1,
      unreadCount: meta?.unreadCount ?? 0,
    },
  };
};

// ==========================================
// GET UNREAD COUNT
// ==========================================

export const getUnreadNotificationCount = async (): Promise<number> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<{ unreadCount: number }>(
    "/notifications/unread-count",
    { token },
  );

  return res.data.unreadCount ?? 0;
};

// ==========================================
// MARK ONE AS READ
// ==========================================

export const markNotificationAsRead = async (
  id: string,
): Promise<AppNotification> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<AppNotification>(
    `/notifications/${id}/read`,
    {
      method: "PATCH",
      token,
    },
  );

  return res.data;
};

// ==========================================
// MARK ALL AS READ
// ==========================================

export const markAllNotificationsAsRead = async (): Promise<number> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<{ modifiedCount: number }>(
    "/notifications/read-all",
    {
      method: "PATCH",
      token,
    },
  );

  return res.data.modifiedCount ?? 0;
};

// ==========================================
// LIVE REFRESH EVENT
// ==========================================

export const NOTIFICATIONS_REFRESH_EVENT = "econexa:notifications-refresh";

export function notifyNotificationsRefresh() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NOTIFICATIONS_REFRESH_EVENT));
}
