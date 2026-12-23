"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Clock,
  Loader2,
  MapPin,
  Package,
  PlusCircle,
  RefreshCw,
  Recycle,
  XCircle,
} from "lucide-react";

import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { PayNowButton } from "@/components/shared/PayNowButton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getAuthToken } from "@/lib/auth-client";
import {
  cancelRequest,
  getMyRequests,
  type CollectionRequestRecord,
} from "@/lib/services/request.service";
import type { ApiMeta, RequestStatus } from "@/lib/types";

const CANCELLABLE_STATUSES: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "PICKUP_ASSIGNED",
  "SCHEDULED",
];

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getAreaLabel(area: CollectionRequestRecord["areaId"]) {
  if (typeof area === "string") return "—";
  return area?.name ? `${area.name}${area.city ? `, ${area.city}` : ""}` : "—";
}

function getPayableAmount(request: CollectionRequestRecord) {
  return Number(request.finalFee || 0) > 0
    ? Number(request.finalFee)
    : Number(request.estimatedFee || 0);
}

async function fetchMyRequests() {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again to view your requests.");
  }

  const res = await getMyRequests(token, { limit: "100" });
  return {
    data: Array.isArray(res.data) ? res.data : [],
    meta: res.meta ?? null,
  };
}

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequestRecord[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] =
    useState<CollectionRequestRecord | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchMyRequests();
      setRequests(result.data);
      setMeta(result.meta);
    } catch (err) {
      setRequests([]);
      setError(
        err instanceof Error ? err.message : "Unable to load your requests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchMyRequests()
      .then((result) => {
        if (!active) return;
        setRequests(result.data);
        setMeta(result.meta);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setRequests([]);
        setError(
          err instanceof Error ? err.message : "Unable to load your requests.",
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();

    return requests.filter((request) => {
      if (statusFilter !== "ALL" && request.status !== statusFilter) {
        return false;
      }

      if (!query) return true;

      return (
        request.requestNumber.toLowerCase().includes(query) ||
        request.pickupAddress.toLowerCase().includes(query) ||
        getAreaLabel(request.areaId).toLowerCase().includes(query) ||
        request.items.some((item) =>
          item.categoryNameSnapshot.toLowerCase().includes(query),
        )
      );
    });
  }, [requests, search, statusFilter]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;

    try {
      setCancellingId(cancelTarget._id);
      setError("");

      const token = await getAuthToken();
      if (!token) {
        throw new Error("Please sign in again to cancel this request.");
      }

      const updated = await cancelRequest(
        cancelTarget._id,
        token,
        "Cancelled by customer",
      );
      setRequests((previous) =>
        previous.map((item) =>
          item._id === cancelTarget._id
            ? {
                ...item,
                ...updated,
                status: "CANCELLED",
              }
            : item,
        ),
      );
      toast.success(`Request ${cancelTarget.requestNumber} cancelled.`);
      setCancelTarget(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to cancel this request.";
      setError(message);
      toast.error(message);
      setCancelTarget(null);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-300">
            <Recycle size={18} />
            EcoNexa Pickup Service
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-green-950 sm:text-3xl dark:text-green-100">
            My Pickup Requests
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Track the status of your scheduled waste pickup requests.
          </p>
        </div>

        <Link
          href="/dashboard/request-pickup"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-700"
        >
          <PlusCircle size={18} />
          New Pickup Request
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by request no, category, area or address..."
          className="w-full flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:focus:ring-green-900"
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-green-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="ALL">All Statuses</option>
          <option value="REQUESTED">Requested</option>
          <option value="APPROVED">Approved</option>
          <option value="PICKUP_ASSIGNED">Pickup Assigned</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="COLLECTED">Collected</option>
          <option value="AWAITING_PAYMENT">Awaiting Payment</option>
          <option value="PAID">Paid</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <button
          type="button"
          onClick={() => void loadRequests()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="text-center">
            <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-green-600 dark:text-green-400" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading your requests...</p>
          </div>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400">
            <Package size={28} />
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {requests.length === 0
              ? "No pickup requests yet"
              : "No matching requests"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {requests.length === 0
              ? "Create your first waste pickup request and our team will review it soon."
              : "Try changing your search or status filter."}
          </p>
          {requests.length === 0 && (
            <Link
              href="/dashboard/request-pickup"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-700"
            >
              <PlusCircle size={17} />
              Request Pickup
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((request) => {
            const totalWeight = request.items.reduce(
              (sum, item) => sum + item.estimatedWeightKg,
              0,
            );
            const totalActualWeight = request.items.reduce(
              (sum, item) => sum + Number(item.actualWeightKg || 0),
              0,
            );
            const payableAmount = getPayableAmount(request);
            const canPayNow =
              request.status === "AWAITING_PAYMENT" &&
              request.paymentStatus === "PENDING" &&
              payableAmount > 0;
            const canCancel = CANCELLABLE_STATUSES.includes(request.status);

            return (
              <article
                key={request._id}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start dark:border-slate-800">
                  <div>
                    <Link
                      href={`/dashboard/requests/${request._id}`}
                      className="text-lg font-bold text-green-950 transition hover:text-green-700 dark:text-green-100 dark:hover:text-green-300"
                    >
                      {request.requestNumber}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Submitted on {formatDate(request.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={request.status} />
                    <StatusBadge status={request.paymentStatus} />
                  </div>
                </div>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Package className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Waste Categories
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {request.items.map((item) => (
                            <span
                              key={item.categoryId}
                              className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-300"
                            >
                              {item.categoryNameSnapshot} ·{" "}
                              {item.estimatedWeightKg} kg
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Pickup Address
                        </p>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          {request.pickupAddress}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Area: {getAreaLabel(request.areaId)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Preferred Pickup
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {formatDate(request.preferredDate)}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <Clock size={13} />
                          {request.preferredTimeSlot.replace(/_/g, " ")}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {totalActualWeight > 0
                            ? "Actual Weight"
                            : "Estimated Weight"}
                        </p>
                        <p className="mt-1 font-bold text-slate-800 dark:text-slate-100">
                          {(totalActualWeight > 0
                            ? totalActualWeight
                            : totalWeight
                          ).toFixed(1)}{" "}
                          kg
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {Number(request.finalFee || 0) > 0
                            ? "Final Payable"
                            : "Estimated Fee"}
                        </p>
                        <p className="mt-1 font-bold text-green-700 dark:text-green-300">
                          ৳{payableAmount.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {request.instructions && (
                      <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Instructions: {request.instructions}
                      </p>
                    )}

                    {request.cancellationReason && (
                      <p className="text-xs leading-5 text-red-500">
                        Cancellation reason: {request.cancellationReason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <Link
                    href={`/dashboard/requests/${request._id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50 dark:border-green-800 dark:bg-slate-900 dark:text-green-300 dark:hover:bg-green-950/40"
                  >
                    View Details
                    <ArrowRight size={16} />
                  </Link>

                  {canPayNow ? (
                    <PayNowButton
                      requestId={request._id}
                      amount={payableAmount}
                    />
                  ) : canCancel ? (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(request)}
                      disabled={cancellingId === request._id}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      {cancellingId === request._id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <XCircle size={16} />
                      )}
                      Cancel Request
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">
                      Cancellation is not available for this status.
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {meta && meta.total > 0 && (
        <p className="text-center text-xs text-slate-400">
          Showing {requests.length} of {meta.total} request
          {meta.total === 1 ? "" : "s"}
        </p>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => void handleConfirmCancel()}
        title="Cancel Pickup Request"
        description={
          cancelTarget
            ? `Are you sure you want to cancel pickup request ${cancelTarget.requestNumber}? This action cannot be undone.`
            : ""
        }
        confirmLabel="Yes, Cancel Request"
        isLoading={Boolean(cancelTarget && cancellingId === cancelTarget._id)}
      />
    </div>
  );
}
