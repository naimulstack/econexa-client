"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  MapPin,
  RefreshCw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { TableSkeleton } from "@/components/shared/PageLoader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  getOperatorRequests,
  type OperatorRequest,
} from "@/lib/api/operator-portal";
import type { ApiMeta } from "@/lib/types";

const PAGE_LIMIT = 10;

export default function OperatorAssignedRequestsPage() {
  const [requests, setRequests] = useState<OperatorRequest[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getOperatorRequests({
        search: search.trim(),
        status,
        sort,
        page,
        limit: PAGE_LIMIT,
      });
      setRequests(res.items);
      setMeta(res.meta ?? null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load requests",
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRequests();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  const totalPages = meta?.totalPages ?? 1;
  const total = meta?.total ?? requests.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#14532D] dark:text-green-200">
            Assigned Requests
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            View and manage waste collection requests assigned to you
            automatically or by Admin.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void loadRequests()}
          disabled={loading}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 lg:flex-row dark:border-slate-700 dark:bg-slate-900">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-slate-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by request number, category, or address..."
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="lg:w-56"
          aria-label="Filter by status"
        >
          <option value="ALL">All Statuses</option>
          <option value="PICKUP_ASSIGNED">New Assigned (Pickup Assigned)</option>
          <option value="APPROVED">Approved (Legacy)</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="COLLECTED">Collected</option>
          <option value="AWAITING_PAYMENT">Awaiting Payment</option>
          <option value="PAID">Paid (Ready to Recycle)</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
        <Select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="lg:w-52"
          aria-label="Sort requests"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="preferredDate">Preferred Pickup Date</option>
        </Select>
      </div>

      {loading && <TableSkeleton rows={5} />}
      {!loading && error && (
        <ErrorState message={error} onRetry={() => void loadRequests()} />
      )}
      {!loading && !error && requests.length === 0 && (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No assigned requests"
          description="Requests assigned to you automatically or by Admin will appear here."
        />
      )}

      {!loading && !error && requests.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-700 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase text-[#64748B] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
                  <th className="px-5 py-3.5">Request #</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Area</th>
                  <th className="px-5 py-3.5">Pickup Address</th>
                  <th className="px-5 py-3.5">Waste / Estimated Weight</th>
                  <th className="px-5 py-3.5">Preferred Date &amp; Time</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-700">
                {requests.map((req) => {
                  const estWeight = req.items.reduce(
                    (sum, item) => sum + item.estimatedWeightKg,
                    0,
                  );
                  return (
                    <tr key={req._id} className="hover:bg-[#F0FDF4]/50 dark:hover:bg-green-950/40">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-[#14532D] dark:text-green-200">
                        {req.requestNumber}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#1E293B] dark:text-slate-100">
                          {req.customerId?.name ?? "—"}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {req.customerId?.phone || req.customerId?.email || ""}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-[#475569] dark:text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#16A34A] dark:text-green-400" />
                          <span>
                            {req.areaId?.name
                              ? `${req.areaId.name}${req.areaId.city ? `, ${req.areaId.city}` : ""}`
                              : "—"}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-[220px] px-5 py-4 text-[#475569] dark:text-slate-300">
                        <p className="truncate" title={req.pickupAddress}>
                          {req.pickupAddress}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="max-w-[200px] text-xs font-medium text-[#1E293B] dark:text-slate-100">
                          {req.items
                            .map((item) => item.categoryNameSnapshot)
                            .join(", ") || "—"}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#16A34A] dark:text-green-400">
                          {estWeight.toFixed(1)} kg
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#475569] dark:text-slate-300">
                        <div className="flex items-start gap-1.5">
                          <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B] dark:text-slate-400" />
                          <div>
                            <p>
                              {new Date(req.preferredDate).toLocaleDateString()}
                            </p>
                            <p className="mt-0.5 text-[#64748B] dark:text-slate-400">
                              {req.preferredTimeSlot}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link href={`/operator/assigned-requests/${req._id}`}>
                          <Button
                            size="sm"
                            className="bg-[#16A34A] text-white hover:bg-[#15803D]"
                          >
                            Manage
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {meta && total > 0 && (
            <div className="flex flex-col justify-between gap-3 border-t border-[#E2E8F0] px-5 py-4 sm:flex-row sm:items-center dark:border-slate-700">
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Page <span className="font-semibold">{page}</span> of{" "}
                <span className="font-semibold">{totalPages}</span> ·{" "}
                {total} total assigned request{total === 1 ? "" : "s"}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page <= 1 || loading}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={page >= totalPages || loading}
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
