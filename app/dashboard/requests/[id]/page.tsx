"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Recycle,
  XCircle,
} from "lucide-react";

import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { PayNowButton } from "@/components/shared/PayNowButton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getAuthToken } from "@/lib/auth-client";
import {
  getPaymentForRequest,
  type PaymentRecord,
} from "@/lib/api/payments";
import {
  cancelRequest,
  getRequestById,
  type CollectionRequestRecord,
} from "@/lib/services/request.service";
import type { RequestStatus } from "@/lib/types";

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

function formatDateTime(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

function getAreaLabel(area: CollectionRequestRecord["areaId"]) {
  if (typeof area === "string") return "—";
  return area?.name ? `${area.name}${area.city ? `, ${area.city}` : ""}` : "—";
}

export default function RequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const requestId = String(params.id ?? "");

  const [request, setRequest] = useState<CollectionRequestRecord | null>(null);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  // Show a one-time message when the customer returns from the gateway.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentResult = params.get("payment");

    if (!paymentResult) return;

    if (paymentResult === "success") {
      toast.success("Payment successful. Thank you for choosing EcoNexa!");
    } else if (paymentResult === "cancelled") {
      toast.info("Payment was cancelled. You can try again whenever you're ready.");
    } else {
      toast.error("Payment was not completed. Please try again.");
    }

    window.history.replaceState(
      null,
      "",
      window.location.pathname,
    );
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        if (!requestId) {
          throw new Error("Invalid request ID.");
        }

        const token = await getAuthToken();
        if (!token) {
          throw new Error("Please sign in again to view this request.");
        }

        const data = await getRequestById(requestId, token);
        if (active) {
          setRequest(data);
        }

        if (data.paymentStatus === "PAID") {
          try {
            const paymentData = await getPaymentForRequest(data._id);
            if (active) {
              setPayment(paymentData);
            }
          } catch {
            // Payment details are supplementary; the request still renders.
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load request details.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [requestId]);

  const handleConfirmCancel = async () => {
    if (!request) return;

    try {
      setCancelling(true);
      setError("");

      const token = await getAuthToken();
      if (!token) {
        throw new Error("Please sign in again to cancel this request.");
      }

      await cancelRequest(request._id, token, "Cancelled by customer");
      const fresh = await getRequestById(request._id, token);
      setRequest(fresh);
      setCancelModalOpen(false);
      toast.success(`Request ${request.requestNumber} cancelled.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to cancel this request.";
      setError(message);
      toast.error(message);
      setCancelModalOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-3 h-9 w-9 animate-spin text-green-600 dark:text-green-400" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading request details...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          <div className="flex items-center gap-2">
            <AlertCircle size={19} />
            {error || "Request not found."}
          </div>
        </div>

        <Link
          href="/dashboard/requests"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800 dark:text-green-300 dark:hover:text-green-200"
        >
          <ArrowLeft size={17} />
          Back to My Requests
        </Link>
      </div>
    );
  }

  const totalEstimatedWeight = request.items.reduce(
    (sum, item) => sum + Number(item.estimatedWeightKg || 0),
    0,
  );
  const totalActualWeight = request.items.reduce(
    (sum, item) => sum + Number(item.actualWeightKg || 0),
    0,
  );
  const canCancel = CANCELLABLE_STATUSES.includes(request.status);
  const payableAmount = getPayableAmount(request);
  const canPayNow =
    request.status === "AWAITING_PAYMENT" &&
    request.paymentStatus === "PENDING" &&
    payableAmount > 0;
  const paymentCompleted =
    request.paymentStatus === "PAID" ||
    request.status === "PAID" ||
    request.status === "COMPLETED";
  const paidAmount = payment?.amount ?? payableAmount;
  const paidAt = payment?.paidAt ?? request.updatedAt;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800 dark:text-green-300 dark:hover:text-green-200"
          >
            <ArrowLeft size={17} />
            Back to My Requests
          </Link>

          <h1 className="mt-4 text-2xl font-bold text-green-950 sm:text-3xl dark:text-green-100">
            {request.requestNumber}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Submitted on {formatDate(request.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={request.status} />
          <StatusBadge status={request.paymentStatus} />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {(canPayNow || paymentCompleted) && (
        <section
          className={
            paymentCompleted
              ? "rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/40"
              : "rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm dark:border-amber-800 dark:bg-amber-950/40"
          }
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100">
                  {paymentCompleted ? (
                    <CheckCircle2 size={19} className="text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <CreditCard size={19} className="text-amber-600 dark:text-amber-400" />
                  )}
                  {paymentCompleted ? "Payment Receipt" : "Payment Due"}
                </h2>
                <StatusBadge
                  status={paymentCompleted ? "PAID" : "PENDING"}
                />
                {!paymentCompleted && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                    Payment Pending
                  </span>
                )}
                {paymentCompleted && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
                    Payment Successful
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                {paymentCompleted
                  ? "Your payment has been verified successfully. Thank you for keeping waste recycling on track."
                  : "Waste collection is complete and your final bill is ready. Pay securely through the EcoNexa payment gateway."}
              </p>
            </div>

            {canPayNow && (
              <PayNowButton
                requestId={request._id}
                amount={payableAmount}
                className="shrink-0"
              />
            )}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/70 bg-white/80 p-4 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Request ID</p>
              <p className="mt-1 font-bold text-green-800 dark:text-green-200">
                {request.requestNumber}
              </p>
            </div>

            <div className="rounded-xl border border-white/70 bg-white/80 p-4 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Actual Collected Weight
              </p>
              <p className="mt-1 font-bold text-slate-800 dark:text-slate-100">
                {totalActualWeight.toFixed(2)} kg
              </p>
            </div>

            <div className="rounded-xl border border-white/70 bg-white/80 p-4 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Final Payable Amount
              </p>
              <p className="mt-1 font-bold text-green-700 dark:text-green-300">
                {formatMoney(payableAmount)}
              </p>
            </div>

            <div className="rounded-xl border border-white/70 bg-white/80 p-4 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {paymentCompleted ? "Paid Amount" : "Payment Status"}
              </p>
              <p className="mt-1 font-bold text-slate-800 dark:text-slate-100">
                {paymentCompleted ? formatMoney(paidAmount) : "Awaiting Payment"}
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900">
            <div className="border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Waste Categories &amp; Pricing
              </p>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {request.items.map((item) => {
                const actualWeight = Number(item.actualWeightKg || 0);
                const itemFee =
                  Number(item.itemFinalFee || 0) > 0
                    ? Number(item.itemFinalFee)
                    : actualWeight * Number(item.unitPriceSnapshot || 0);

                return (
                  <div
                    key={item.categoryId}
                    className="flex flex-col justify-between gap-2 px-4 py-3 text-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {item.categoryNameSnapshot}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {actualWeight.toFixed(2)} kg ×{" "}
                        {formatMoney(Number(item.unitPriceSnapshot || 0))}/kg
                      </p>
                    </div>
                    <p className="font-semibold text-green-700 dark:text-green-300">
                      {formatMoney(itemFee)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {paymentCompleted && (
            <div className="mt-4 grid gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-sm sm:grid-cols-3 dark:border-emerald-800 dark:bg-slate-900">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Transaction ID
                </p>
                <p className="mt-1 break-all font-semibold text-slate-800 dark:text-slate-100">
                  {payment?.tranId ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Payment Date
                </p>
                <p className="mt-1 font-semibold text-slate-800 dark:text-slate-100">
                  {formatDateTime(paidAt)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Paid Amount
                </p>
                <p className="mt-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  {formatMoney(paidAmount)}
                </p>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <Package size={18} className="text-green-600 dark:text-green-400" />
            Pickup Summary
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Estimated Weight</dt>
              <dd className="font-semibold text-slate-800 dark:text-slate-100">
                {totalEstimatedWeight.toFixed(2)} kg
              </dd>
            </div>

            {totalActualWeight > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Actual Weight</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-100">
                  {totalActualWeight.toFixed(2)} kg
                </dd>
              </div>
            )}

            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Estimated Fee</dt>
              <dd className="font-semibold text-slate-800 dark:text-slate-100">
                {formatMoney(request.estimatedFee)}
              </dd>
            </div>

            {Number(request.finalFee || 0) > 0 && (
              <div className="flex justify-between gap-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <dt className="font-semibold text-slate-700 dark:text-slate-200">Final Fee</dt>
                <dd className="font-bold text-green-700 dark:text-green-300">
                  {formatMoney(request.finalFee)}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <CalendarDays size={18} className="text-green-600 dark:text-green-400" />
            Pickup Schedule
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <CalendarDays size={16} className="mt-0.5 shrink-0 text-slate-400" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Preferred Date</p>
                <p className="mt-0.5 font-semibold text-slate-700 dark:text-slate-200">
                  {formatDate(request.preferredDate)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock size={16} className="mt-0.5 shrink-0 text-slate-400" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Preferred Time Slot</p>
                <p className="mt-0.5 font-semibold text-slate-700 dark:text-slate-200">
                  {request.preferredTimeSlot.replace(/_/g, " ")}
                </p>
              </div>
            </div>

            {request.confirmedPickupDate && (
              <div className="rounded-xl bg-green-50 p-3 text-xs text-green-800 dark:bg-green-950/40 dark:text-green-200">
                Confirmed pickup: {formatDate(request.confirmedPickupDate)}
                {request.confirmedTimeSlot
                  ? ` · ${request.confirmedTimeSlot}`
                  : ""}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <MapPin size={18} className="text-green-600 dark:text-green-400" />
          Pickup Address
        </div>

        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{request.pickupAddress}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Area: {getAreaLabel(request.areaId)}
        </p>

        {request.instructions && (
          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Special instructions:{" "}
            </span>
            {request.instructions}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 p-5 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <Recycle size={18} className="text-green-600 dark:text-green-400" />
            Waste Items
          </h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {request.items.map((item) => {
            const itemWeight =
              Number(item.actualWeightKg || 0) > 0
                ? Number(item.actualWeightKg)
                : Number(item.estimatedWeightKg || 0);
            const itemPrice =
              Number(item.itemFinalFee || 0) > 0
                ? Number(item.itemFinalFee)
                : itemWeight * Number(item.unitPriceSnapshot || 0);

            return (
              <div
                key={item.categoryId}
                className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {item.categoryNameSnapshot}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {itemWeight} kg × ৳{item.unitPriceSnapshot}/kg
                  </p>
                  {item.description && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 sm:text-right">
                  <StatusBadge status={item.processingStatus} />
                  <p className="font-bold text-green-700 dark:text-green-300">
                    {formatMoney(itemPrice)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {request.cancellationReason && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          Cancellation reason: {request.cancellationReason}
        </div>
      )}

      {request.statusHistory.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Status Timeline</h2>

          <div className="mt-4 space-y-4">
            {request.statusHistory.map((log, index) => (
              <div key={`${log.status}-${log.timestamp}-${index}`} className="flex gap-3">
                <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-green-600" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={log.status} />
                    <span className="text-xs text-slate-400">
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>
                  {log.note && (
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{log.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {canCancel && (
        <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => router.push("/dashboard/requests")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            Back to Requests
          </button>

          <button
            type="button"
            onClick={() => setCancelModalOpen(true)}
            disabled={cancelling}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            {cancelling ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <XCircle size={17} />
            )}
            Cancel Request
          </button>
        </div>
      )}

      <ConfirmModal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={() => void handleConfirmCancel()}
        title="Cancel Pickup Request"
        description={`Are you sure you want to cancel pickup request ${request.requestNumber}? This action cannot be undone.`}
        confirmLabel="Yes, Cancel Request"
        isLoading={cancelling}
      />
    </div>
  );
}
