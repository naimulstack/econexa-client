
"use client";

import {
  MapPin,
  Phone,
  Building2,
  Recycle,
  CalendarDays,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import type { RecyclingCenter } from "@/lib/api/admin-recycling-center";

interface CenterDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  center: RecyclingCenter | null;
}

export default function CenterDetailsDialog({
  open,
  onOpenChange,
  center,
}: CenterDetailsDialogProps) {
  if (!center) return null;

  const areaName =
    typeof center.areaId === "string"
      ? "Area details unavailable"
      : center.areaId?.name || "Unknown Area";

  const categories = (center.acceptedCategoryIds || []).map((item) =>
    typeof item === "string"
      ? { id: item, name: "Category details unavailable" }
      : { id: item._id, name: item.name },
  );

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#14532D] dark:text-green-200">
            Recycling Center Details
          </DialogTitle>

          <DialogDescription>
            Complete information about this recycling facility.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="flex items-center gap-4 rounded-2xl bg-green-50 p-5 dark:bg-green-950/40">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 dark:bg-green-900/50">
              <Building2 className="h-7 w-7 text-green-700 dark:text-green-300" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="break-words text-lg font-bold text-[#14532D] dark:text-green-200">
                {center.name}
              </h3>

              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  center.isActive
                    ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                    : "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400"
                }`}
              >
                {center.isActive ? "Active Center" : "Inactive Center"}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Address</p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-100">
                  {center.address}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Building2 className="mt-1 h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Area</p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-100">{areaName}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Contact Phone
                </p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-100">
                  {center.contactPhone || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Recycle className="mt-1 h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />

              <div className="flex-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Accepted Categories
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {categories.length ? (
                    categories.map((category) => (
                      <span
                        key={category.id}
                        className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 dark:bg-green-950/40 dark:text-green-300"
                      >
                        {category.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-400">
                      No categories assigned
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <CalendarDays className="h-4 w-4" />
                Created At
              </div>

              <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-100">
                {formatDate(center.createdAt)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <CalendarDays className="h-4 w-4" />
                Last Updated
              </div>

              <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-100">
                {formatDate(center.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
