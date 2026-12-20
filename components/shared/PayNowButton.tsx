"use client";

import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { initiatePayment } from "@/lib/api/payments";
import { cn } from "@/lib/utils";

interface PayNowButtonProps {
  requestId: string;
  amount: number;
  className?: string;
}

function formatMoney(value: number) {
  return `৳${Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function PayNowButton({
  requestId,
  amount,
  className,
}: PayNowButtonProps) {
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handlePayment = async () => {
    if (isRedirecting) return;

    setIsRedirecting(true);

    try {
      const result = await initiatePayment(requestId);

      if (!result.gatewayPageUrl) {
        throw new Error("Payment gateway did not return a checkout URL.");
      }

      toast.success("Redirecting to secure payment checkout...");
      window.location.assign(result.gatewayPageUrl);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to start payment. Please try again.",
      );
      setIsRedirecting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handlePayment()}
      disabled={isRedirecting}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      {isRedirecting ? (
        <Loader2 size={17} className="animate-spin" />
      ) : (
        <CreditCard size={17} />
      )}
      {isRedirecting ? "Redirecting..." : `Pay Now ${formatMoney(amount)}`}
    </button>
  );
}
