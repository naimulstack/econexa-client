import { apiClient } from "@/lib/apiClient";
import type { PaymentStatus } from "@/lib/types";

export interface PaymentRecord {
  _id: string;
  requestId: string;
  customerId: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  paymentMethod?: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface InitiatePaymentResponse {
  checkoutUrl: string;
  tranId: string;
  amount: number;
  currency: string;
}

export async function initiatePayment(
  requestId: string,
  token: string,
): Promise<InitiatePaymentResponse> {
  const res = await apiClient<InitiatePaymentResponse>("/payments/initiate", {
    method: "POST",
    token,
    body: { requestId },
  });
  return res.data;
}

export async function getPaymentForRequest(
  requestId: string,
  token: string,
): Promise<PaymentRecord | null> {
  const res = await apiClient<PaymentRecord | null>(
    `/payments/request/${requestId}`,
    { token },
  );
  return res.data;
}

export async function getMyPayments(token: string): Promise<PaymentRecord[]> {
  const res = await apiClient<PaymentRecord[]>("/payments/my", { token });
  return Array.isArray(res.data) ? res.data : [];
}
