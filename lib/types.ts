export type UserRole = "CUSTOMER" | "OPERATOR" | "ADMIN";

export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "PICKUP_ASSIGNED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

export type ProcessingStatus = "PENDING" | "PROCESSED";

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: ApiMeta;
}
