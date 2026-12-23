"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PackageCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { TableSkeleton } from "@/components/shared/PageLoader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  getOperatorRequests,
  type OperatorRequest,
} from "@/lib/api/operator-portal";

export default function OperatorCollectionsPage() {
  const [items, setItems] = useState<OperatorRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    getOperatorRequests({ limit: 50 })
      .then((res) =>
        setItems(
          res.items.filter((r) =>
            ["SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID"].includes(
              r.status,
            ),
          ),
        ),
      )
      .catch((err: unknown) =>
        setError(
          err instanceof Error ? err.message : "Failed to load collections",
        ),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    getOperatorRequests({ limit: 50 })
      .then((res) => {
        if (active) {
          setItems(
            res.items.filter((r) =>
              ["SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID"].includes(
                r.status,
              ),
            ),
          );
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load collections",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#14532D] dark:text-green-200">
            Active Collections
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Scheduled pickups, collected waste, and paid requests ready for
            recycling.
          </p>
        </div>
        <Button variant="outline" onClick={load} disabled={loading}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {loading && <TableSkeleton rows={5} />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon={<PackageCheck className="h-6 w-6" />}
          title="No active collections"
          description="Scheduled and collected requests assigned to you will appear here."
        />
      )}

      {!loading && !error && items.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-700 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase text-[#64748B] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
                  <th className="px-5 py-3.5">Request #</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Final Fee</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-700">
                {items.map((req) => (
                  <tr key={req._id} className="hover:bg-[#F0FDF4]/50 dark:hover:bg-green-950/40">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#14532D] dark:text-green-200">
                      {req.requestNumber}
                    </td>
                    <td className="px-5 py-4">{req.customerId?.name ?? "—"}</td>
                    <td className="px-5 py-4 font-medium">
                      ৳{(req.finalFee || req.estimatedFee).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={req.paymentStatus} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link href={`/operator/assigned-requests/${req._id}`}>
                        <Button size="sm" variant="outline">
                          Open
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
