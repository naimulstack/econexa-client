"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MapPin,
  PackageCheck,
  Recycle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageLoader } from "@/components/shared/PageLoader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  completeRecyclingRequest,
  confirmPickupSchedule,
  getActiveRecyclingCenters,
  getOperatorRequestById,
  recordWasteCollection,
  saveRecyclingRecord,
  type ActiveRecyclingCenter,
  type OperatorRequest,
} from "@/lib/api/operator-portal";

export default function OperatorRequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<OperatorRequest | null>(null);
  const [centers, setCenters] = useState<ActiveRecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Schedule state
  const [pickupDate, setPickupDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("10:00 AM - 12:00 PM");

  // Collection state
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [collectionNotes, setCollectionNotes] = useState("");

  // Recycling state per category
  const [recyclableMap, setRecyclableMap] = useState<Record<string, string>>({});
  const [nonRecyclableMap, setNonRecyclableMap] = useState<
    Record<string, string>
  >({});
  const [centerMap, setCenterMap] = useState<Record<string, string>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [detail, activeCenters] = await Promise.all([
        getOperatorRequestById(id),
        getActiveRecyclingCenters().catch(() => []),
      ]);
      setRequest(detail.request);
      setCenters(activeCenters);

      const initialWeights: Record<string, string> = {};
      detail.request.items.forEach((item) => {
        initialWeights[item.categoryId] = String(
          item.actualWeightKg > 0
            ? item.actualWeightKg
            : item.estimatedWeightKg,
        );
      });
      setWeights(initialWeights);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load request details",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    Promise.all([
      getOperatorRequestById(id),
      getActiveRecyclingCenters().catch(() => []),
    ])
      .then(([detail, activeCenters]) => {
        if (!active) return;
        setRequest(detail.request);
        setCenters(activeCenters);

        const initialWeights: Record<string, string> = {};
        detail.request.items.forEach((item) => {
          initialWeights[item.categoryId] = String(
            item.actualWeightKg > 0
              ? item.actualWeightKg
              : item.estimatedWeightKg,
          );
        });
        setWeights(initialWeights);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load request details",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !pickupDate) return;
    setSubmitting(true);
    try {
      await confirmPickupSchedule(request._id, {
        confirmedPickupDate: pickupDate,
        confirmedTimeSlot: timeSlot,
      });
      toast.success("Pickup schedule confirmed!");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to confirm schedule",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCollect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    setSubmitting(true);
    try {
      const items = request.items.map((item) => ({
        categoryId: item.categoryId,
        actualWeightKg: Number(weights[item.categoryId] || 0),
      }));
      await recordWasteCollection(request._id, {
        items,
        collectionNotes: collectionNotes.trim() || undefined,
      });
      toast.success("Collection recorded & final fee calculated!");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to record collection",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveRecycling = async (categoryId: string) => {
    if (!request) return;
    setSubmitting(true);
    try {
      await saveRecyclingRecord(request._id, {
        categoryId,
        recyclableWeightKg: Number(recyclableMap[categoryId] || 0),
        nonRecyclableWeightKg: Number(nonRecyclableMap[categoryId] || 0),
        centerId: centerMap[categoryId] || null,
        notes: notesMap[categoryId]?.trim() || undefined,
      });
      toast.success("Recycling record saved!");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save recycling record",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async () => {
    if (!request) return;
    setSubmitting(true);
    try {
      await completeRecyclingRequest(request._id);
      toast.success("Request marked as COMPLETED!");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to complete request",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Loading request details..." />;
  if (error || !request) {
    return (
      <ErrorState
        message={error ?? "Request not found"}
        onRetry={() => void loadData()}
      />
    );
  }

  const allProcessed = request.items.every(
    (i) => i.processingStatus === "PROCESSED",
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/operator/assigned-requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#16A34A] hover:underline dark:text-green-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Assigned Requests
          </Link>
          <h1 className="mt-2 font-mono text-2xl font-bold text-[#14532D] dark:text-green-200">
            {request.requestNumber}
          </h1>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={request.status} />
          <StatusBadge status={request.paymentStatus} />
        </div>
      </div>

      {/* Customer & Address */}
      <Card>
        <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-[#64748B] dark:text-slate-400">
              Customer
            </p>
            <p className="mt-1 font-semibold text-[#1E293B] dark:text-slate-100">
              {request.customerId?.name ?? "—"}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              {request.customerId?.phone} · {request.customerId?.email}
            </p>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A] dark:text-green-400" />
            <div>
              <p className="text-xs font-semibold uppercase text-[#64748B] dark:text-slate-400">
                Pickup Address
              </p>
              <p className="mt-1 text-sm text-[#1E293B] dark:text-slate-100">
                {request.pickupAddress}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Area: {request.areaId?.name ?? "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Confirm Schedule (when assigned) */}
      {(request.status === "PICKUP_ASSIGNED" ||
        request.status === "APPROVED") && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarClock className="h-5 w-5 text-[#2563EB] dark:text-blue-400" />
              Confirm Pickup Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSchedule} className="grid gap-4 sm:grid-cols-3">
              <Input
                type="date"
                required
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
              />
              <Select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              >
                <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
                <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM</option>
              </Select>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#2563EB] text-white hover:bg-blue-700"
              >
                {submitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Confirm Schedule
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Record Waste Collection (when SCHEDULED) */}
      {request.status === "SCHEDULED" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PackageCheck className="h-5 w-5 text-[#16A34A] dark:text-green-400" />
              Record Actual Collected Weights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCollect} className="space-y-4">
              {request.items.map((item) => (
                <div
                  key={item.categoryId}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] p-4 sm:flex-row sm:items-center dark:border-slate-700"
                >
                  <div>
                    <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                      {item.categoryNameSnapshot}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      Est: {item.estimatedWeightKg} kg · Saved Price: ৳
                      {item.unitPriceSnapshot}/kg
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      required
                      value={weights[item.categoryId] ?? ""}
                      onChange={(e) =>
                        setWeights((prev) => ({
                          ...prev,
                          [item.categoryId]: e.target.value,
                        }))
                      }
                      className="w-32"
                    />
                    <span className="text-xs text-[#64748B] dark:text-slate-400">kg</span>
                  </div>
                </div>
              ))}
              <Input
                placeholder="Collection notes (optional)"
                value={collectionNotes}
                onChange={(e) => setCollectionNotes(e.target.value)}
              />
              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#16A34A] text-white hover:bg-[#15803D]"
              >
                {submitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Submit Collection &amp; Calculate Final Fee
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 7: Record Recycling (when PAID) */}
      {request.status === "PAID" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Recycle className="h-5 w-5 text-[#16A34A] dark:text-green-400" />
              Waste Sorting &amp; Recycling
            </CardTitle>
            {allProcessed && (
              <Button
                onClick={() => void handleComplete()}
                disabled={submitting}
                className="bg-[#16A34A] text-white hover:bg-[#15803D]"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Mark COMPLETED
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {request.items.map((item) => (
              <div
                key={item.categoryId}
                className="space-y-3 rounded-xl border border-[#E2E8F0] p-4 dark:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                    {item.categoryNameSnapshot} ({item.actualWeightKg} kg
                    collected)
                  </p>
                  <StatusBadge status={item.processingStatus} />
                </div>

                {item.processingStatus === "PENDING" && (
                  <div className="grid gap-3 sm:grid-cols-4">
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="Recyclable kg"
                      value={recyclableMap[item.categoryId] ?? ""}
                      onChange={(e) =>
                        setRecyclableMap((p) => ({
                          ...p,
                          [item.categoryId]: e.target.value,
                        }))
                      }
                    />
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="Non-recyclable kg"
                      value={nonRecyclableMap[item.categoryId] ?? ""}
                      onChange={(e) =>
                        setNonRecyclableMap((p) => ({
                          ...p,
                          [item.categoryId]: e.target.value,
                        }))
                      }
                    />
                    <Select
                      value={centerMap[item.categoryId] ?? ""}
                      onChange={(e) =>
                        setCenterMap((p) => ({
                          ...p,
                          [item.categoryId]: e.target.value,
                        }))
                      }
                    >
                      <option value="">Optional Recycling Center</option>
                      {centers.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                    <Button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleSaveRecycling(item.categoryId)}
                      className="bg-[#16A34A] text-white hover:bg-[#15803D]"
                    >
                      Save Sorting
                    </Button>
                    <Input
                      className="sm:col-span-4"
                      placeholder="Processing notes (optional)"
                      value={notesMap[item.categoryId] ?? ""}
                      onChange={(e) =>
                        setNotesMap((p) => ({
                          ...p,
                          [item.categoryId]: e.target.value,
                        }))
                      }
                    />
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
