"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, RotateCcw, XCircle } from "lucide-react";

function PaymentCancelledContent() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("request_id") ?? "";
  const isFailed = searchParams.get("status") === "failed";

  const retryHref = requestId
    ? `/dashboard/requests/${requestId}`
    : "/dashboard/requests";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div
          className={
            isFailed
              ? "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400"
              : "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400"
          }
        >
          <XCircle className="h-6 w-6" />
        </div>

        <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
          {isFailed ? "Payment Failed" : "Payment Cancelled"}
        </h1>

        <p className="mt-2 text-sm text-[#475569] dark:text-slate-300">
          {isFailed
            ? "The payment gateway could not complete your transaction. No money was marked as paid for this request."
            : "You cancelled the payment before it was completed. No money was marked as paid for this request."}{" "}
          Your request is still awaiting payment, so you can try again whenever
          you are ready.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href={retryHref}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#15803D]"
          >
            <RotateCcw className="h-4 w-4" />
            {requestId ? "Try Again" : "Go to My Requests"}
          </Link>
          <Link
            href="/dashboard/payments"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm font-semibold text-[#14532D] transition hover:bg-[#F1F5F9] dark:border-slate-700 dark:text-green-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Payments
          </Link>
        </div>
      </div>
    </main>
  );
}

function PaymentCancelledFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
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

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<PaymentCancelledFallback />}>
      <PaymentCancelledContent />
    </Suspense>
  );
}
