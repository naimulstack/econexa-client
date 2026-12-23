"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCw,
  Wallet,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { PayNowButton } from "@/components/shared/PayNowButton";
import { getAuthToken } from "@/lib/auth-client";
import {
  getMyRequests,
  type CollectionRequestRecord,
} from "@/lib/services/request.service";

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

function formatMoney(value?: number) {
  return `৳${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getPayableAmount(request: CollectionRequestRecord) {
  return Number(request.finalFee || 0) > 0
    ? Number(request.finalFee)
    : Number(request.estimatedFee || 0);
}

async function fetchRequests() {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Please sign in again to view your payments.");
  }

  const res = await getMyRequests(token);
  return Array.isArray(res.data) ? res.data : [];
}

export default function PaymentsPage() {
  const [requests, setRequests] = useState<CollectionRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetchRequests()
      .then((data) => {
        if (!active) return;
        setRequests(data);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Unable to load payments.",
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

  const handleRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      setError("");
      const data = await fetchRequests();
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load payments.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  const summary = useMemo(() => {
    const awaiting = requests.filter(
      (request) =>
        request.status === "AWAITING_PAYMENT" ||
        (request.paymentStatus !== "PAID" &&
          (request.status === "COLLECTED" || request.status === "PAID")),
    );
    const paid = requests.filter(
      (request) =>
        request.paymentStatus === "PAID" ||
        request.status === "PAID" ||
        request.status === "COMPLETED",
    );

    const awaitingAmount = awaiting.reduce(
      (sum, request) => sum + getPayableAmount(request),
      0,
    );
    const paidAmount = paid.reduce(
      (sum, request) => sum + getPayableAmount(request),
      0,
    );

    return {
      awaitingCount: awaiting.length,
      awaitingAmount,
      paidCount: paid.length,
      paidAmount,
    };
  }, [requests]);

  const paymentRequests = useMemo(
    () =>
      [...requests].sort((a, b) => {
        const aPriority =
          a.status === "AWAITING_PAYMENT" || a.paymentStatus === "FAILED"
            ? 0
            : 1;
        const bPriority =
          b.status === "AWAITING_PAYMENT" || b.paymentStatus === "FAILED"
            ? 0
            : 1;
        if (aPriority !== bPriority) return aPriority - bPriority;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }),
    [requests],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-300">
            <Wallet size={18} />
            EcoNexa Payments
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-green-950 sm:text-3xl dark:text-green-100">
            Payments
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Track pickup fees and payment status for your collection requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-900"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm dark:border-amber-900 dark:bg-slate-900">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Awaiting Payment
              </p>
              <p className="mt-3 text-2xl font-bold text-amber-700 dark:text-amber-300">
                {formatMoney(summary.awaitingAmount)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {summary.awaitingCount} request
                {summary.awaitingCount === 1 ? "" : "s"}
              </p>
            </div>
            <div className="rounded-xl bg-amber-100 p-3 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
              <Clock3 size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm dark:border-emerald-900 dark:bg-slate-900">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Paid</p>
              <p className="mt-3 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {formatMoney(summary.paidAmount)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {summary.paidCount} paid request
                {summary.paidCount === 1 ? "" : "s"}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
              <CheckCircle2 size={22} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
        Secure online payments are processed through SSLCommerz. Pay the final
        bill after waste collection and your request will be verified
        server-side before it is marked paid.
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 p-5 dark:border-slate-800">
          <h2 className="text-lg font-bold text-green-950 dark:text-green-100">Payment History</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Fees and payment status for your pickup requests
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[240px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-green-600 dark:text-green-400" />
          </div>
        ) : paymentRequests.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400">
              <Wallet size={27} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">No payment records yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Create a pickup request and its fee will appear here.
            </p>
            <Link
              href="/dashboard/request-pickup"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-700"
            >
              Request Pickup
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-4 font-semibold">Request ID</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Payment Status</th>
                  <th className="px-5 py-4 font-semibold">Request Status</th>
                  <th className="px-5 py-4 font-semibold text-right">
                    Details
                  </th>
                  <th className="px-5 py-4 font-semibold text-right">
                    Payment
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paymentRequests.map((request) => (
                  <tr key={request._id} className="hover:bg-green-50/50 dark:hover:bg-green-950/40">
                    <td className="px-5 py-4 font-semibold text-green-700 dark:text-green-300">
                      {request.requestNumber}
                    </td>
                    <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(request.createdAt)}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-700 dark:text-slate-200">
                      {formatMoney(getPayableAmount(request))}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={request.paymentStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/dashboard/requests/${request._id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 hover:text-green-800 dark:text-green-300 dark:hover:text-green-200"
                      >
                        View
                        <ArrowRight size={14} />
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {request.status === "AWAITING_PAYMENT" &&
                      request.paymentStatus === "PENDING" &&
                      getPayableAmount(request) > 0 ? (
                        <PayNowButton
                          requestId={request._id}
                          amount={getPayableAmount(request)}
                          className="px-3 py-1.5 text-xs"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">
                          {request.paymentStatus === "PAID"
                            ? "Paid"
                            : "Not available"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
