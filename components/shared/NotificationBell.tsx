"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ClipboardList,
  CreditCard,
  Inbox,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Truck,
  UserCheck,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import {
  getMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  NOTIFICATIONS_REFRESH_EVENT,
  notifyNotificationsRefresh,
  type AppNotification,
  type NotificationType,
} from "@/lib/api/notifications";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

const POLL_INTERVAL_MS = 15000;

const TYPE_ICON: Record<
  NotificationType,
  React.ComponentType<{ className?: string }>
> = {
  NEW_REQUEST: ClipboardList,
  REQUEST_SUBMITTED: ClipboardList,
  REQUEST_APPROVED: ShieldCheck,
  REQUEST_REJECTED: XCircle,
  REQUEST_CANCELLED: XCircle,
  PICKUP_ASSIGNED: UserCheck,
  PICKUP_SCHEDULED: Truck,
  WASTE_COLLECTED: Truck,
  PAYMENT_COMPLETED: CreditCard,
  RECYCLING_COMPLETED: CheckCheck,
};

const TYPE_ICON_STYLES: Record<NotificationType, string> = {
  NEW_REQUEST: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
  REQUEST_SUBMITTED: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
  REQUEST_APPROVED: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
  REQUEST_REJECTED: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
  REQUEST_CANCELLED: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
  PICKUP_ASSIGNED: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400",
  PICKUP_SCHEDULED: "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400",
  WASTE_COLLECTED: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
  PAYMENT_COMPLETED: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
  RECYCLING_COMPLETED: "bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400",
};

function getRelatedRequestId(
  notification: AppNotification,
): string | null {
  const related = notification.relatedRequestId;
  if (!related) return null;
  if (typeof related === "string") return related;
  return related._id ?? null;
}

function getNotificationHref(
  notification: AppNotification,
  role: UserRole,
): string | null {
  const requestId = getRelatedRequestId(notification);
  if (!requestId) {
    if (role === "CUSTOMER") return "/dashboard/requests";
    if (role === "OPERATOR") return "/operator/assigned-requests";
    return "/admin/requests";
  }

  if (role === "CUSTOMER") return `/dashboard/requests/${requestId}`;
  if (role === "OPERATOR") return `/operator/assigned-requests/${requestId}`;
  return "/admin/requests";
}

function formatRelativeTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

interface NotificationBellProps {
  role: UserRole;
  /** Optional extra class on the wrapper. */
  className?: string;
}

export function NotificationBell({ role, className }: NotificationBellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(true);

  const loadNotifications = useCallback(
    async (options?: { background?: boolean }) => {
      await Promise.resolve();

      if (!activeRef.current) return;

      if (!isAuthenticated) {
        setNotifications([]);
        setUnreadCount(0);
        setLoading(false);
        return;
      }

      try {
        const result = await getMyNotifications({
          filter,
          limit: 20,
        });

        if (!activeRef.current) return;

        setNotifications(result.items);
        setUnreadCount(result.meta.unreadCount);
        setLoadError(null);
      } catch (error) {
        if (!activeRef.current) return;
        if (!options?.background) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load notifications.",
          );
        }
      } finally {
        if (activeRef.current && !options?.background) {
          setLoading(false);
        }
      }
    },
    [filter, isAuthenticated],
  );

  // Initial load, tab filter changes, and route changes refresh the list.
  useEffect(() => {
    activeRef.current = true;
    let cancelled = false;

    const fetchList = async () => {
      await Promise.resolve();
      if (cancelled) return;
      await loadNotifications({ background: false });
    };

    void fetchList();

    return () => {
      cancelled = true;
      activeRef.current = false;
    };
  }, [loadNotifications, pathname]);

  // Keep unread badge fresh while the user stays on the same page.
  useEffect(() => {
    if (!isAuthenticated) return;

    const refresh = () => {
      void loadNotifications({ background: true });
    };

    const interval = window.setInterval(refresh, POLL_INTERVAL_MS);
    const handleRefreshEvent = () => refresh();

    window.addEventListener("focus", refresh);
    window.addEventListener(
      NOTIFICATIONS_REFRESH_EVENT,
      handleRefreshEvent as EventListener,
    );

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
      window.removeEventListener(
        NOTIFICATIONS_REFRESH_EVENT,
        handleRefreshEvent as EventListener,
      );
    };
  }, [isAuthenticated, loadNotifications]);

  // Close dropdown on outside click / Escape.
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      void loadNotifications({ background: true });
    }
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await loadNotifications({ background: true });
    if (activeRef.current) setRefreshing(false);
  };

  const handleFilterChange = (nextFilter: "all" | "unread") => {
    setLoading(true);
    setFilter(nextFilter);
  };

  const handleMarkOneRead = async (notification: AppNotification) => {
    if (notification.isRead || markingId) return;

    setMarkingId(notification._id);

    try {
      await markNotificationAsRead(notification._id);
      if (!activeRef.current) return;

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === notification._id ? { ...item, isRead: true } : item,
        ),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      notifyNotificationsRefresh();
    } catch (error) {
      if (!activeRef.current) return;
      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to mark notification as read.",
      );
    } finally {
      if (activeRef.current) setMarkingId(null);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;

    setMarkingAll(true);

    try {
      await markAllNotificationsAsRead();
      if (!activeRef.current) return;

      setNotifications((prev) =>
        filter === "unread"
          ? []
          : prev.map((item) => ({ ...item, isRead: true })),
      );
      setUnreadCount(0);
      notifyNotificationsRefresh();
    } catch (error) {
      if (!activeRef.current) return;
      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to mark all notifications as read.",
      );
    } finally {
      if (activeRef.current) setMarkingAll(false);
    }
  };

  if (isLoading || !isAuthenticated) {
    return null;
  }

  const badgeText = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        aria-expanded={open}
        className="relative rounded-lg border border-[#E2E8F0] bg-white p-2 text-[#475569] transition-colors hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-slate-900">
            {badgeText}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-3 right-3 top-[68px] z-50 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[380px] dark:border-slate-700 dark:bg-slate-900">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-[#14532D] dark:text-emerald-200">
                Notifications
              </p>
              {unreadCount > 0 && (
                <Badge className="bg-red-500 px-1.5 py-0 text-[10px] text-white hover:bg-red-500">
                  {badgeText} new
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => void handleManualRefresh()}
                disabled={refreshing}
                aria-label="Refresh notifications"
                className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <RefreshCw
                  className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
                />
              </button>
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                disabled={unreadCount === 0 || markingAll}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#16A34A] hover:bg-[#F0FDF4] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-emerald-950/40 dark:text-green-400"
              >
                {markingAll ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCheck className="h-3.5 w-3.5" />
                )}
                Mark all read
              </button>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1 border-b border-[#E2E8F0] px-3 py-2 dark:border-slate-800">
            {(["all", "unread"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleFilterChange(tab)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-medium capitalize transition-colors",
                  filter === tab
                    ? "bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950/60 dark:text-emerald-200"
                    : "text-[#64748B] hover:bg-[#F8FAFC] dark:text-slate-400 dark:hover:bg-slate-800",
                )}
              >
                {tab === "all" ? "All" : `Unread (${unreadCount})`}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="max-h-[380px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-[#64748B] dark:text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading notifications...
              </div>
            ) : loadError ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-red-600 dark:text-red-400">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void loadNotifications({ background: false })}
                  className="mt-3 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B] dark:bg-slate-800 dark:text-slate-400">
                  <Inbox className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-[#334155] dark:text-slate-200">
                  {filter === "unread"
                    ? "No unread notifications"
                    : "No notifications yet"}
                </p>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  {filter === "unread"
                    ? "You're all caught up."
                    : "Updates about your pickup requests will appear here."}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#F1F5F9] dark:divide-slate-800">
                {notifications.map((notification) => {
                  const Icon =
                    TYPE_ICON[notification.type] ?? ClipboardList;
                  const iconStyle =
                    TYPE_ICON_STYLES[notification.type] ??
                    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
                  const href = getNotificationHref(notification, role);

                  const content = (
                    <div className="flex gap-3 px-4 py-3">
                      <div
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                          iconStyle,
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={cn(
                              "text-sm leading-snug text-[#1E293B] dark:text-slate-100",
                              !notification.isRead && "font-semibold",
                            )}
                          >
                            {notification.title}
                          </p>
                          {!notification.isRead && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-500" />
                          )}
                        </div>
                        <p className="mt-1 break-words text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                          {notification.message}
                        </p>
                        <p className="mt-1.5 text-[11px] text-[#94A3B8] dark:text-slate-500">
                          {formatRelativeTime(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  );

                  const itemClass = cn(
                    "block w-full text-left transition-colors hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70",
                    !notification.isRead && "bg-[#F0FDF4]/60 dark:bg-emerald-950/20",
                  );

                  return (
                    <li key={notification._id}>
                      {href ? (
                        <Link
                          href={href}
                          className={itemClass}
                          onClick={(event) => {
                            if (!notification.isRead) {
                              event.preventDefault();
                              void handleMarkOneRead(notification).then(() => {
                                setOpen(false);
                                router.push(href);
                              });
                            } else {
                              setOpen(false);
                            }
                          }}
                        >
                          {content}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className={itemClass}
                          onClick={() => void handleMarkOneRead(notification)}
                          disabled={markingId === notification._id}
                        >
                          {content}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
