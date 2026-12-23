"use client";

import { useEffect, useState } from "react";
import { Building2, MapPin, Phone, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { DashboardCardSkeleton } from "@/components/shared/PageLoader";
import {
  getActiveRecyclingCenters,
  type ActiveRecyclingCenter,
} from "@/lib/api/operator-portal";

export default function OperatorRecyclingCentersPage() {
  const [centers, setCenters] = useState<ActiveRecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    getActiveRecyclingCenters()
      .then((res) => setCenters(res))
      .catch((err: unknown) =>
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load recycling centers",
        ),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    getActiveRecyclingCenters()
      .then((res) => {
        if (active) setCenters(res);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load recycling centers",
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#14532D] dark:text-green-200">
            Active Recycling Centers
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Drop-off centers available for sorting and recycling collected
            waste.
          </p>
        </div>
        <Button variant="outline" onClick={load} disabled={loading}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {loading && <DashboardCardSkeleton count={3} />}
      {!loading && error && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && centers.length === 0 && (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No active recycling centers"
          description="Active recycling centers added by Admin will appear here."
        />
      )}

      {!loading && !error && centers.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {centers.map((center) => (
            <Card key={center._id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{center.name}</CardTitle>
                  <Badge variant="default">Active</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm text-[#475569] dark:text-slate-300">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A] dark:text-green-400" />
                  <span>
                    {center.address}
                    {center.areaId?.name ? ` (${center.areaId.name})` : ""}
                  </span>
                </div>
                {center.contactPhone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-blue-400" />
                    <span>{center.contactPhone}</span>
                  </div>
                )}
                {center.acceptedCategoryIds &&
                  center.acceptedCategoryIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {center.acceptedCategoryIds.map((cat) => (
                        <Badge key={cat._id} variant="outline">
                          {cat.name}
                        </Badge>
                      ))}
                    </div>
                  )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
