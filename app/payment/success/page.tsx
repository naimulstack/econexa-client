"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCw,
  ShieldQuestion,
} from "lucide-react";

import { getPaymentForRequest, type PaymentRecord } from "@/lib/api/payments";
import { getAuthToken } from "@/lib/auth-client";
import {
  getRequestById,
  type CollectionRequestRecord,
} from "@/lib/services/request.service";

type PaymentSuccessState = "verifying" | "paid" | "pending" | "unverified";

function formatMoney(value?: number) {
  return `৳${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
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

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("request_id") ?? "";
  const tranId = searchParams.get("tran_id") ?? "";

  const [state, setState] = useState<PaymentSuccessState>(
    requestId ? "verifying" : "unverified",
  );
  const [request, setRequest] = useState<CollectionRequestRecord | null>(null);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    if (!requestId) return;

    let active = true;

    const verify = async () => {
      try {
        const token = await getAuthToken();

        if (!token) {
          if (active) setState("unverified");
          return;
        }

        const data = await getRequestById(requestId, token);

        if (!active) return;

        setRequest(data);

        if (data.paymentStatus !== "PAID") {
          setState("pending");
          return;
        }

        try {
          const paymentData = await getPaymentForRequest(requestId);
          if (active) setPayment(paymentData);
        } catch {
          // The verified request status is the source of truth.
        }

        if (active) setState("paid");
      } catch {
        if (active) setState("unverified");
      }
    };

    void verify();

    return () => {
      active = false;
    };
  }, [requestId]);

  const paidAmount =
    payment?.amount ??
    (request
      ? Number(request.finalFee || 0) > 0
        ? Number(request.finalFee)
        : Number(request.estimatedFee || 0)
      : 0);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 dark:bg-slate-950">
      <div className="w-full max-w-xl rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {state === "verifying" && (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
            <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
              Verifying your payment
            </h1>
            <p className="mt-2 text-sm text-[#475569] dark:text-slate-300">
              Please wait while we confirm the transaction with the payment
              gateway.
            </p>
          </div>
        )}

        {state === "paid" && (
          <>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
                Payment Successful
              </h1>
              <p className="mt-2 text-sm text-[#475569] dark:text-slate-300">
                Your payment has been verified by the gateway and your request
                is now marked as paid.
              </p>
            </div>

            <dl className="mt-6 grid gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-950">
              <div>
                <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Request ID
                </dt>
                <dd className="mt-1 font-semibold text-[#14532D] dark:text-green-200">
                  {request?.requestNumber ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Transaction ID
                </dt>
                <dd className="mt-1 break-all font-semibold text-[#0F172A] dark:text-slate-100">
                  {payment?.tranId ?? (tranId || "—")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Paid Amount
                </dt>
                <dd className="mt-1 font-semibold text-green-700 dark:text-green-300">
                  {formatMoney(paidAmount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  Payment Date
                </dt>
                <dd className="mt-1 font-semibold text-[#0F172A] dark:text-slate-100">
                  {formatDateTime(payment?.paidAt ?? request?.updatedAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/dashboard/requests/${requestId}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#15803D]"
              >
                View Request Details
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/payments"
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm font-semibold text-[#14532D] transition hover:bg-[#F1F5F9] dark:border-slate-700 dark:text-green-200 dark:hover:bg-slate-800"
              >
                Back to Payments
              </Link>
            </div>
          </>
        )}

        {state === "pending" && (
          <>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400">
                <Clock3 className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
                Payment verification in progress
              </h1>
              <p className="mt-2 text-sm text-[#475569] dark:text-slate-300">
                The gateway reported a successful payment, but our server has not
                confirmed it yet. This usually takes a few seconds. Refresh the
                status before trying to pay again.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#15803D]"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Status
              </button>
              <Link
                href={
                  requestId
                    ? `/dashboard/requests/${requestId}`
                    : "/dashboard/requests"
                }
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm font-semibold text-[#14532D] transition hover:bg-[#F1F5F9] dark:border-slate-700 dark:text-green-200 dark:hover:bg-slate-800"
              >
                Go to My Requests
              </Link>
            </div>
          </>
        )}

        {state === "unverified" && (
          <>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <ShieldQuestion className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
                Payment status not confirmed
              </h1>
              <p className="mt-2 text-sm text-[#475569] dark:text-slate-300">
                We could not confirm this payment on this page. Open your
                requests to see the verified status — a payment is only marked
                successful after the server validates it with the gateway.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard/requests"
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#15803D]"
              >
                Go to My Requests
              </Link>
              <Link
                href="/dashboard/payments"
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm font-semibold text-[#14532D] transition hover:bg-[#F1F5F9] dark:border-slate-700 dark:text-green-200 dark:hover:bg-slate-800"
              >
                Back to Payments
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function PaymentSuccessFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 dark:bg-slate-950">
      <div className="w-full max-w-xl rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
          Loading payment status
        </h1>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentSuccessFallback />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
