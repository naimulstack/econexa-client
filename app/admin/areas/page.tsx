"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast as sonnerToast } from "sonner";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import {
  DashboardCardSkeleton,
  TableSkeleton,
} from "@/components/shared/PageLoader";
import { AreaDialog } from "@/components/admin/areas/AreaDialog";
import { AreaStats } from "@/components/admin/areas/AreaStats";
import { AreaTable } from "@/components/admin/areas/AreaTable";
import { DeleteAreaDialog } from "@/components/admin/areas/DeleteAreaDialog";
import {
  createArea,
  deleteArea,
  getAllAreas,
  updateArea,
  type Area,
  type AreaPayload,
} from "@/lib/api/admin-area";

type SortOption = "newest" | "oldest" | "alphabetical";
const PAGE_SIZE = 10;

export default function AdminAreasPage() {
  const [allAreas, setAllAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);

  // Dialogs
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<Area | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [viewingArea, setViewingArea] = useState<Area | null>(null);
  const [deletingArea, setDeletingArea] = useState<Area | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showToast = useCallback(
    (message: string, type: "success" | "error" = "success") => {
      if (type === "error") {
        sonnerToast.error(message);
      } else {
        sonnerToast.success(message);
      }
      setToast({ message, type });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 4000);
    },
    [],
  );

  const fetchAreas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAllAreas({ limit: 100 });
      setAllAreas(res.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load service areas.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getAllAreas({ limit: 100 })
      .then((res) => {
        if (active) {
          setAllAreas(res.items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load service areas.",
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

  // Global stats calculated from complete dataset
  const stats = useMemo(() => {
    const total = allAreas.length;
    const active = allAreas.filter((area) => area.isActive).length;
    return {
      total,
      active,
      inactive: total - active,
    };
  }, [allAreas]);

  // Filtered + Sorted list
  const filteredAreas = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = allAreas.filter((area) => {
      if (statusFilter === "active" && !area.isActive) return false;
      if (statusFilter === "inactive" && area.isActive) return false;

      if (!q) return true;
      return (
        area.name.toLowerCase().includes(q) ||
        (area.city ?? "").toLowerCase().includes(q) ||
        (area.description ?? "").toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sort === "alphabetical") return a.name.localeCompare(b.name);
      if (sort === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [allAreas, search, sort, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAreas.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedAreas = filteredAreas.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const hasFilters =
    search.trim() !== "" || statusFilter !== "all" || sort !== "newest";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setSort("newest");
    setPage(1);
  };

  const openCreateDialog = () => {
    setEditingArea(null);
    setDialogError(null);
    setDialogOpen(true);
  };

  const openEditDialog = (area: Area) => {
    setEditingArea(area);
    setDialogError(null);
    setDialogOpen(true);
  };

  const handleSaveArea = async (payload: AreaPayload) => {
    setDialogError(null);
    try {
      if (editingArea) {
        await updateArea(editingArea._id, payload);
        showToast("Service area updated successfully.");
      } else {
        await createArea(payload);
        showToast("Service area created successfully.");
      }
      setDialogOpen(false);
      await fetchAreas();
    } catch (err) {
      setDialogError(
        err instanceof Error ? err.message : "Failed to save service area.",
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingArea) return;
    setIsDeleting(true);
    try {
      const res = await deleteArea(deletingArea._id);
      showToast(res.message || "Area updated successfully.");
      setDeletingArea(null);
      await fetchAreas();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete area.",
        "error",
      );
      setDeletingArea(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <p className="text-sm font-medium text-[#16A34A] dark:text-green-400">
            Admin Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#14532D] sm:text-3xl dark:text-green-200">
            Area Management
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
            Manage service areas and control waste collection coverage.
          </p>
        </div>

        <Button
          onClick={openCreateDialog}
          className="self-start bg-[#16A34A] text-white shadow-xs hover:bg-[#15803D] sm:self-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Area
        </Button>
      </motion.div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === "success"
              ? "border-emerald-200 bg-[#F0FDF4] text-[#166534] dark:border-emerald-800 dark:bg-green-950/40 dark:text-green-300"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.message}</span>
          </div>
          <button type="button" onClick={() => setToast(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      {loading ? (
        <DashboardCardSkeleton count={4} />
      ) : (
        <AreaStats
          totalAreas={stats.total}
          activeAreas={stats.active}
          inactiveAreas={stats.inactive}
        />
      )}

      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_170px_170px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-slate-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by area name or city..."
              className="pl-9"
            />
          </div>

          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | "active" | "inactive");
              setPage(1);
            }}
          >
            <option value="all">All Areas</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>

          <Select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortOption);
              setPage(1);
            }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="alphabetical">Alphabetical</option>
          </Select>

          <div className="flex gap-2">
            {hasFilters && (
              <Button variant="outline" onClick={clearFilters}>
                <RotateCcw className="mr-1.5 h-4 w-4" />
                Clear
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => void fetchAreas()}
              disabled={loading}
            >
              <RefreshCw
                className={`mr-1.5 h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Table / States */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="border-b border-[#E2E8F0] px-5 py-4 dark:border-slate-700">
          <h2 className="text-base font-semibold text-[#14532D] dark:text-green-200">
            Service Areas
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
            Showing {paginatedAreas.length} of {filteredAreas.length} matching
            areas
          </p>
        </div>

        {loading ? (
          <div className="p-5">
            <TableSkeleton rows={5} />
          </div>
        ) : error ? (
          <div className="p-5">
            <ErrorState message={error} onRetry={() => void fetchAreas()} />
          </div>
        ) : allAreas.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<MapPin className="h-6 w-6" />}
              title="No service areas yet"
              description="Add your first service area so customers can request waste pickups."
              action={
                <Button
                  onClick={openCreateDialog}
                  className="bg-[#16A34A] text-white hover:bg-[#15803D]"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Area
                </Button>
              }
            />
          </div>
        ) : filteredAreas.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No matching areas found"
              description="Try adjusting your search keyword or status filter."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              }
            />
          </div>
        ) : (
          <AreaTable
            areas={paginatedAreas}
            startIndex={startIndex}
            onView={(area) => setViewingArea(area)}
            onEdit={openEditDialog}
            onDelete={(area) => setDeletingArea(area)}
          />
        )}

        {/* Pagination */}
        {!loading && !error && filteredAreas.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] px-5 py-4 text-xs text-[#64748B] sm:flex-row dark:border-slate-700 dark:text-slate-400">
            <span>
              Page {safePage} of {totalPages} · {filteredAreas.length} total
              areas
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <AreaDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        editingArea={editingArea}
        onSubmit={handleSaveArea}
        serverError={dialogError}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteAreaDialog
        area={deletingArea}
        isDeleting={isDeleting}
        onClose={() => setDeletingArea(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      {/* View Details Modal */}
      <Modal
        open={Boolean(viewingArea)}
        onClose={() => setViewingArea(null)}
        title={viewingArea?.name ?? "Area Details"}
        description={viewingArea?.city}
      >
        {viewingArea && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-700 dark:bg-slate-950">
              <span className="text-[#64748B] dark:text-slate-400">Status</span>
              <Badge variant={viewingArea.isActive ? "default" : "warning"}>
                {viewingArea.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                Description
              </p>
              <p className="mt-1 text-[#1E293B] dark:text-slate-100">
                {viewingArea.description || "No description provided."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B] dark:border-slate-700 dark:text-slate-400">
              <div>
                <p className="font-medium text-[#1E293B] dark:text-slate-100">Created</p>
                <p className="mt-0.5">
                  {new Date(viewingArea.createdAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div>
                <p className="font-medium text-[#1E293B] dark:text-slate-100">Last Updated</p>
                <p className="mt-0.5">
                  {new Date(viewingArea.updatedAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setViewingArea(null)}>
                Close
              </Button>
              <Button
                className="bg-[#16A34A] text-white hover:bg-[#15803D]"
                onClick={() => {
                  const area = viewingArea;
                  setViewingArea(null);
                  openEditDialog(area);
                }}
              >
                Edit Area
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
