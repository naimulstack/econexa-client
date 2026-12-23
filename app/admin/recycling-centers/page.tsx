
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Building2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import CenterStats from "./CenterStats";
import CenterTable from "./CenterTable";
import CenterDialog from "./CenterDialog";
import CenterDetailsDialog from "./CenterDetailsDialog";
import DeleteCenterDialog from "./DeleteCenterDialog";

import {
  getAllRecyclingCenters,
  getActiveAreas,
  getActiveCategories,
  type RecyclingCenter,
  type Area,
  type Category,
  type CenterQueryParams,
  type PaginationMeta,
} from "@/lib/api/admin-recycling-center";

const initialMeta: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export default function RecyclingCentersPage() {
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState<CenterQueryParams["sort"]>("newest");

  const [meta, setMeta] = useState<PaginationMeta>(initialMeta);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [selectedCenter, setSelectedCenter] =
    useState<RecyclingCenter | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  // ==========================================
  // LOAD FILTER OPTIONS
  // ==========================================

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [areaData, categoryData] = await Promise.all([
          getActiveAreas(),
          getActiveCategories(),
        ]);

        setAreas(areaData);
        setCategories(categoryData);
      } catch (error) {
        console.error("Failed to load filters:", error);
        toast.error("Failed to load areas and categories");
      }
    };

    loadFilters();
  }, []);

  // ==========================================
  // LOAD RECYCLING CENTERS
  // ==========================================

  const loadCenters = useCallback(async () => {
    setLoading(true);
    setFilterLoading(true);
    setError("");

    try {
      const params: CenterQueryParams = {
        page: meta.page,
        limit: meta.limit,
        sort,
      };

      if (search.trim()) params.search = search.trim();
      if (areaFilter) params.areaId = areaFilter;
      if (categoryFilter) params.categoryId = categoryFilter;
      if (statusFilter) params.isActive = statusFilter;

      const result = await getAllRecyclingCenters(params);

      setCenters(result.items);
      setMeta(result.meta);
    } catch (error) {
      console.error("Failed to load recycling centers:", error);
      setError("Unable to load recycling centers. Please try again.");
      toast.error("Failed to load recycling centers");
    } finally {
      setLoading(false);
      setFilterLoading(false);
    }
  }, [
    meta.page,
    meta.limit,
    search,
    areaFilter,
    categoryFilter,
    statusFilter,
    sort,
    refreshKey,
  ]);

  useEffect(() => {
    void loadCenters();
  }, [loadCenters]);

  // ==========================================
  // REFRESH
  // ==========================================

  const refreshCenters = () => {
    setRefreshKey((previous) => previous + 1);
  };

  // ==========================================
  // FILTER CHANGE
  // ==========================================

  const clearFilters = () => {
    setSearch("");
    setAreaFilter("");
    setCategoryFilter("");
    setStatusFilter("");
    setSort("newest");
    setMeta((previous) => ({ ...previous, page: 1 }));
  };

  const hasFilters =
    search || areaFilter || categoryFilter || statusFilter || sort !== "newest";

  // ==========================================
  // OPEN DIALOGS
  // ==========================================

  const handleCreate = () => {
    setSelectedCenter(null);
    setDialogOpen(true);
  };

  const handleEdit = (center: RecyclingCenter) => {
    setSelectedCenter(center);
    setDialogOpen(true);
  };

  const handleView = (center: RecyclingCenter) => {
    setSelectedCenter(center);
    setDetailsOpen(true);
  };

  const handleDelete = (center: RecyclingCenter) => {
    setSelectedCenter(center);
    setDeleteOpen(true);
  };

  const handleSuccess = () => {
    toast.success("Operation completed successfully");
    refreshCenters();
  };

  // ==========================================
  // PAGINATION
  // ==========================================

  const goToPage = (page: number) => {
    if (page < 1 || page > meta.totalPages) return;

    setMeta((previous) => ({
      ...previous,
      page,
    }));
  };

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error && centers.length === 0 && !loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <Building2 className="mb-4 h-12 w-12 text-slate-300" />

        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Unable to Load Recycling Centers
        </h2>

        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{error}</p>

        <Button
          onClick={refreshCenters}
          className="mt-5 bg-[#16A34A] hover:bg-[#15803D]"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* ====================================== */}
      {/* PAGE HEADER */}
      {/* ====================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 dark:bg-green-900/50">
              <Building2 className="h-5 w-5 text-green-700 dark:text-green-300" />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#14532D] sm:text-3xl dark:text-green-200">
              Recycling Centers
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage recycling facilities, service locations, and accepted
            waste categories.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={refreshCenters}
            disabled={loading}
            className="border-slate-200 dark:border-slate-800"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <Button
            onClick={handleCreate}
            className="bg-[#16A34A] text-white shadow-sm hover:bg-[#15803D]"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Recycling Center
          </Button>
        </div>
      </div>

      {/* ====================================== */}
      {/* STATISTICS */}
      {/* ====================================== */}

      <CenterStats
        centers={centers}
        totalCenters={meta.total}
      />

      {/* ====================================== */}
      {/* FILTERS */}
      {/* ====================================== */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-green-600 dark:text-green-400" />

          <h2 className="font-semibold text-slate-800 dark:text-slate-100">
            Search & Filters
          </h2>

          {filterLoading && (
            <span className="text-xs text-slate-400">Updating...</span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {/* Search */}

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setMeta((previous) => ({ ...previous, page: 1 }));
              }}
              placeholder="Search center..."
              className="pl-9"
            />
          </div>

          {/* Area */}

          <select
            value={areaFilter}
            onChange={(event) => {
              setAreaFilter(event.target.value);
              setMeta((previous) => ({ ...previous, page: 1 }));
            }}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">All Areas</option>

            {areas.map((area) => (
              <option key={area._id} value={area._id}>
                {area.name}
              </option>
            ))}
          </select>

          {/* Category */}

          <select
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setMeta((previous) => ({ ...previous, page: 1 }));
            }}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">All Categories</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>

          {/* Status */}

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setMeta((previous) => ({ ...previous, page: 1 }));
            }}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          {/* Sorting */}

          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as CenterQueryParams["sort"]);
              setMeta((previous) => ({ ...previous, page: 1 }));
            }}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name_asc">Name A–Z</option>
          </select>
        </div>

        {hasFilters && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-700 dark:hover:text-red-300"
            >
              <X className="h-4 w-4" />
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* ====================================== */}
      {/* TABLE */}
      {/* ====================================== */}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#14532D] dark:text-green-200">
              All Recycling Centers
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {meta.total} centers found
            </p>
          </div>
        </div>

        <CenterTable
          centers={centers}
          loading={loading}
          page={meta.page}
          limit={meta.limit}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {/* ====================================== */}
        {/* PAGINATION */}
        {/* ====================================== */}

        {meta.totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Page {meta.page} of {meta.totalPages} · {meta.total} total
              centers
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(meta.page - 1)}
                disabled={meta.page <= 1 || loading}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>

              <span className="rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-300">
                {meta.page}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(meta.page + 1)}
                disabled={meta.page >= meta.totalPages || loading}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ====================================== */}
      {/* CREATE / EDIT DIALOG */}
      {/* ====================================== */}

      <CenterDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        center={selectedCenter}
        onSuccess={handleSuccess}
      />

      {/* ====================================== */}
      {/* DETAILS DIALOG */}
      {/* ====================================== */}

      <CenterDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        center={selectedCenter}
      />

      {/* ====================================== */}
      {/* DELETE DIALOG */}
      {/* ====================================== */}

      <DeleteCenterDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        center={selectedCenter}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
