import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";

export interface InitiatePaymentResult {
  paymentId: string;
  requestId: string;
  requestNumber: string;
  tranId: string;
  amount: number;
  currency: string;
  gatewayName: string;
  gatewayPageUrl: string;
}

export interface PaymentRequestSummary {
  _id: string;
  requestNumber: string;
  status: string;
  paymentStatus: string;
  finalFee: number;
}

export interface PaymentRecord {
  _id: string;
  requestId: PaymentRequestSummary | string;
  customerId: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  paymentMethod?: string;
  status: "UNPAID" | "PENDING" | "PAID" | "FAILED";
  gatewayName?: string;
  gatewayPageUrl?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

async function getAuthTokenOrThrow(): Promise<string> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Please sign in again to continue with payment.");
  }

  return token;
}

// ==========================================
// INITIATE PAYMENT (REQUEST ID ONLY)
// ==========================================

export const initiatePayment = async (
  requestId: string,
): Promise<InitiatePaymentResult> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<InitiatePaymentResult>("/payments/initiate", {
    method: "POST",
    token,
    body: { requestId },
  });

  return res.data;
};

// ==========================================
// CUSTOMER PAYMENT HISTORY
// ==========================================

export const getMyPayments = async (): Promise<PaymentRecord[]> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<PaymentRecord[]>("/payments/my", { token });

  return Array.isArray(res.data) ? res.data : [];
};

// ==========================================
// PAYMENT FOR A REQUEST
// ==========================================

export const getPaymentForRequest = async (
  requestId: string,
): Promise<PaymentRecord | null> => {
  const token = await getAuthTokenOrThrow();

  const res = await apiClient<PaymentRecord | null>(
    `/payments/request/${requestId}`,
    { token },
  );

  return res.data ?? null;
};
