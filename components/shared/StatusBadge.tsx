import { Badge, type BadgeProps } from "@/components/ui/badge";
import type {
  PaymentStatus,
  ProcessingStatus,
  RequestStatus,
} from "@/lib/types";

type StatusValue = RequestStatus | PaymentStatus | ProcessingStatus;

const STATUS_VARIANTS: Record<StatusValue, BadgeProps["variant"]> = {
  REQUESTED: "warning",
  APPROVED: "secondary",
  PICKUP_ASSIGNED: "purple",
  SCHEDULED: "secondary",
  COLLECTED: "teal",
  AWAITING_PAYMENT: "warning",
  PAID: "default",
  COMPLETED: "default",
  REJECTED: "destructive",
  CANCELLED: "destructive",
  UNPAID: "outline",
  PENDING: "warning",
  FAILED: "destructive",
  PROCESSED: "default",
};

export function StatusBadge({ status }: { status: StatusValue }) {
  return (
    <Badge variant={STATUS_VARIANTS[status] ?? "outline"}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
