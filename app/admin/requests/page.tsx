"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  Search,
  UserCheck,
  UserX,
  XCircle,
} from "lucide-react";

import { Modal } from "@/components/ui/dialog";
import {
  assignOperator,
  getAllRequests,
  type AdminRequest,
  type AdminRequestAssignmentLog,
  type AdminRequestStats,
} from "@/lib/api/admin-request";
import { getAdminOperators, type Operator } from "@/lib/api/admin-operator";

// ==========================================
// CONSTANTS
// ==========================================

const statuses = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "PICKUP_ASSIGNED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  APPROVED: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  PICKUP_ASSIGNED: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300",
  REJECTED: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
  SCHEDULED: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300",
  COLLECTED: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  AWAITING_PAYMENT: "bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300",
  PAID: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  COMPLETED: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
  CANCELLED: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const ASSIGNABLE_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "PICKUP_ASSIGNED",
  "SCHEDULED",
];

const ITEMS_PER_PAGE = 10;

type AssignmentFilter = "all" | "unassigned" | "assigned";

// ==========================================
// HELPERS
// ==========================================

const formatDate = (date?: string) => {
  if (!date) return "N/A";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "N/A";
  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date?: string) => {
  if (!date) return "N/A";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "N/A";
  return parsedDate.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amount?: number) =>
  `৳${(amount ?? 0).toLocaleString("en-BD")}`;

const getOperatorName = (
  operatorId: AdminRequestAssignmentLog["operatorId"],
) => {
  if (!operatorId) return "Unknown operator";
  if (typeof operatorId === "string") return operatorId;
  return operatorId.name || operatorId.email || "Unknown operator";
};

const getActorName = (actor: AdminRequestAssignmentLog["assignedBy"]) => {
  if (!actor) return "System (Auto)";
  if (typeof actor === "string") return actor;
  return actor.name || actor.email || "Admin";
};

// ==========================================
// COMPONENT
// ==========================================

export default function AdminRequestsPage() {
  // ----------------------------------------
  // REQUEST STATES
  // ----------------------------------------

  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [assignment, setAssignment] = useState<AssignmentFilter>("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalRequests, setTotalRequests] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [stats, setStats] = useState<AdminRequestStats>({
    total: 0,
    unassigned: 0,
    assigned: 0,
  });

  // ----------------------------------------
  // OPERATOR / ASSIGNMENT STATES
  // ----------------------------------------

  const [operators, setOperators] = useState<Operator[]>([]);
  const [operatorsLoading, setOperatorsLoading] = useState(false);
  const [operatorsError, setOperatorsError] = useState("");

  const [assignTarget, setAssignTarget] = useState<AdminRequest | null>(null);
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState("");

  const [viewTarget, setViewTarget] = useState<AdminRequest | null>(null);

  // ----------------------------------------
  // SEARCH DEBOUNCE
  // ----------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // ----------------------------------------
  // RESET PAGE WHEN FILTERS CHANGE
  // ----------------------------------------

  useEffect(() => {
    setCurrentPage(1);
  }, [status, assignment, debouncedSearch]);

  // ----------------------------------------
  // FETCH REQUESTS
  // ----------------------------------------

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllRequests({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        status: status === "ALL" ? undefined : status,
        search: debouncedSearch.trim() || undefined,
        assignment: assignment === "all" ? undefined : assignment,
      });

      setRequests(data.requests);
      setTotalRequests(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
      setStats(
        data.stats ?? {
          total: data.pagination.total,
          unassigned: data.requests.filter((r) => !r.operatorId).length,
          assigned: data.requests.filter((r) => r.operatorId).length,
        },
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load pickup requests";
      setError(message);
      setRequests([]);
      setTotalRequests(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, status, assignment, debouncedSearch]);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  // ----------------------------------------
  // LOAD OPERATORS (FOR MANUAL ASSIGNMENT)
  // ----------------------------------------

  const loadOperators = useCallback(async () => {
    try {
      setOperatorsLoading(true);
      setOperatorsError("");
      const res = await getAdminOperators({ page: 1, limit: 100 });
      setOperators(res.items);
    } catch (err) {
      setOperatorsError(
        err instanceof Error ? err.message : "Failed to load operators",
      );
    } finally {
      setOperatorsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOperators();
  }, [loadOperators]);

  // ----------------------------------------
  // ELIGIBLE OPERATORS FOR SELECTED REQUEST
  // ----------------------------------------

  const assignAreaId = assignTarget?.areaId?._id ?? "";

  const eligibleOperators = useMemo(() => {
    if (!assignAreaId) return [];
    return operators
      .filter(
        (op) =>
          op.isActive &&
          op.assignedAreaId?._id === assignAreaId &&
          op._id !== assignTarget?.operatorId?._id,
      )
      .sort(
        (a, b) =>
          (a.pendingWorkload ?? a.assignedRequestCount ?? 0) -
          (b.pendingWorkload ?? b.assignedRequestCount ?? 0),
      );
  }, [operators, assignAreaId, assignTarget?.operatorId?._id]);

  // ----------------------------------------
  // OPEN ASSIGN MODAL
  // ----------------------------------------

  const openAssignModal = (request: AdminRequest) => {
    setAssignTarget(request);
    setSelectedOperatorId("");
    setAssignError("");
    setViewTarget(null);
    if (operators.length === 0) {
      void loadOperators();
    }
  };

  // ----------------------------------------
  // MANUAL ASSIGN / REASSIGN
  // ----------------------------------------

  const handleAssign = async () => {
    if (!assignTarget) return;

    if (!selectedOperatorId) {
      setAssignError("Please select an operator to assign.");
      return;
    }

    try {
      setAssigning(true);
      setAssignError("");

      const updated = await assignOperator(
        assignTarget._id,
        selectedOperatorId,
      );

      const operatorLabel =
        updated.operatorId?.name || "the selected operator";

      toast.success(
        `Request ${updated.requestNumber} assigned to ${operatorLabel}.`,
      );

      setAssignTarget(null);
      setSelectedOperatorId("");

      await Promise.all([fetchRequests(), loadOperators()]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to assign operator";
      setAssignError(message);
      toast.error(message);
    } finally {
      setAssigning(false);
    }
  };

  // ----------------------------------------
  // STATISTICS CARDS
  // ----------------------------------------

  const statsCards = [
    {
      title: "Total Requests",
      value: stats.total,
      icon: Package,
      color: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
    },
    {
      title: "Unassigned",
      value: stats.unassigned,
      icon: AlertCircle,
      color: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
    },
    {
      title: "Assigned",
      value: stats.assigned,
      icon: UserCheck,
      color: "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400",
    },
    {
      title: "Active Operators",
      value: operators.filter((op) => op.isActive).length,
      icon: CheckCircle2,
      color: "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400",
    },
  ];

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="space-y-7">
      {/* ======================================
          HEADER
      ====================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-green-600 dark:text-green-400">
            EcoNexa / Admin
          </p>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
            Pickup Requests
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Monitor all pickup requests, track operator workloads, and assign
            unassigned or reassigned requests manually.
          </p>
        </div>

        <button
          onClick={() => {
            void fetchRequests();
            void loadOperators();
          }}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* ======================================
          STATISTICS
      ====================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{stat.title}</p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">
                    {stat.value.toLocaleString()}
                  </h2>
                </div>
                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ======================================
          FILTERS
      ====================================== */}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row">
          {/* SEARCH */}
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by request number, customer or address..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-800 dark:focus:ring-green-900"
            />
          </div>

          {/* STATUS FILTER */}
          <div className="relative lg:w-64">
            <Filter
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-green-500 dark:border-slate-800 dark:bg-slate-900"
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ASSIGNMENT TABS */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: "All Requests", count: stats.total },
              {
                key: "unassigned",
                label: "Unassigned",
                count: stats.unassigned,
              },
              { key: "assigned", label: "Assigned", count: stats.assigned },
            ] as { key: AssignmentFilter; label: string; count: number }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setAssignment(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                assignment === tab.key
                  ? "bg-green-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-900"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  assignment === tab.key
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ======================================
          REQUEST TABLE
      ====================================== */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center dark:border-slate-800">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-slate-100">
              {assignment === "unassigned"
                ? "Unassigned Requests"
                : assignment === "assigned"
                  ? "Assigned Requests"
                  : "All Requests"}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {assignment === "unassigned"
                ? "Requests waiting for admin manual assignment"
                : "Customer pickup requests with operator assignment details"}
            </p>
          </div>
          <span className="w-fit rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-300">
            {totalRequests} Record{totalRequests === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-green-600 dark:text-green-400" size={30} />
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <XCircle className="mx-auto text-red-400" size={40} />
            <p className="mt-3 font-medium text-red-600 dark:text-red-400">{error}</p>
            <button
              onClick={() => void fetchRequests()}
              className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center">
            {assignment === "unassigned" ? (
              <UserX className="mx-auto text-slate-300" size={42} />
            ) : (
              <Package className="mx-auto text-slate-300" size={42} />
            )}
            <h3 className="mt-4 font-semibold text-slate-800 dark:text-slate-100">
              {assignment === "unassigned"
                ? "No unassigned requests"
                : "No requests found"}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {assignment === "unassigned"
                ? "All requests currently have an assigned operator."
                : "No pickup requests match your search and filters."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-4">Request</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Pickup</th>
                  <th className="px-5 py-4">Area</th>
                  <th className="px-5 py-4">Assigned Operator</th>
                  <th className="px-5 py-4">Fee</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {requests.map((request) => {
                  const canAssign = ASSIGNABLE_STATUSES.includes(
                    request.status,
                  );
                  const operator = request.operatorId;
                  return (
                    <tr
                      key={request._id}
                      className="transition hover:bg-slate-50 dark:hover:bg-slate-900"
                    >
                      {/* REQUEST NUMBER */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {request.requestNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Created: {formatDate(request.createdAt)}
                        </p>
                      </td>

                      {/* CUSTOMER */}
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800 dark:text-slate-100">
                          {request.customerId?.name || "Unknown"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {request.customerId?.email || "N/A"}
                        </p>
                        {request.customerId?.phone && (
                          <p className="mt-1 text-xs text-slate-400">
                            {request.customerId.phone}
                          </p>
                        )}
                      </td>

                      {/* PICKUP */}
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <CalendarDays
                            size={15}
                            className="mt-0.5 shrink-0 text-slate-400"
                          />
                          <div>
                            <p>{formatDate(request.preferredDate)}</p>
                            <p className="mt-1 text-xs text-slate-400">
                              {request.preferredTimeSlot}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* AREA */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <MapPin
                            size={15}
                            className="shrink-0 text-slate-400"
                          />
                          <span>
                            {request.areaId?.name || "N/A"}
                            {request.areaId?.city
                              ? `, ${request.areaId.city}`
                              : ""}
                          </span>
                        </div>
                      </td>

                      {/* ASSIGNED OPERATOR */}
                      <td className="px-5 py-4">
                        {operator ? (
                          <div>
                            <p className="font-medium text-slate-800 dark:text-slate-100">
                              {operator.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              Area:{" "}
                              {operator.assignedAreaId?.name || "Unassigned"}
                            </p>
                            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
                              <Clock size={12} />
                              Pending workload:{" "}
                              {operator.pendingWorkload ?? 0}
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                            <AlertCircle size={13} />
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* FEE */}
                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-100">
                        {formatCurrency(request.estimatedFee)}
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[request.status] ||
                            "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {request.status.replaceAll("_", " ")}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewTarget(request)}
                            className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => openAssignModal(request)}
                            disabled={!canAssign}
                            title={
                              canAssign
                                ? operator
                                  ? "Reassign operator"
                                  : "Assign operator"
                                : `Cannot assign in ${request.status} status`
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-400"
                          >
                            <UserCheck size={14} />
                            {operator ? "Reassign" : "Assign"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        {!loading && !error && totalPages > 1 && (
          <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Page{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {currentPage}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {totalPages}
              </span>
              <span className="ml-2">({totalRequests} total requests)</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.max(1, prev - 1))
                }
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                <ChevronLeft size={16} />
                Previous
              </button>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ======================================
          MANUAL ASSIGN / REASSIGN MODAL
      ====================================== */}

      <Modal
        open={Boolean(assignTarget)}
        onClose={() => {
          if (!assigning) setAssignTarget(null);
        }}
        title={assignTarget?.operatorId ? "Reassign Operator" : "Assign Operator"}
        description={
          assignTarget
            ? `Request ${assignTarget.requestNumber} · ${assignTarget.areaId?.name || "Unknown area"}`
            : undefined
        }
        className="max-w-xl"
      >
        {assignTarget && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="grid gap-2 sm:grid-cols-2">
                <p>
                  <span className="text-slate-500 dark:text-slate-400">Customer:</span>{" "}
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {assignTarget.customerId?.name || "Unknown"}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">Area:</span>{" "}
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {assignTarget.areaId?.name || "N/A"}
                    {assignTarget.areaId?.city
                      ? `, ${assignTarget.areaId.city}`
                      : ""}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">Current Operator:</span>{" "}
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {assignTarget.operatorId?.name || "Unassigned"}
                  </span>
                </p>
                <p>
                  <span className="text-slate-500 dark:text-slate-400">Status:</span>{" "}
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {assignTarget.status.replaceAll("_", " ")}
                  </span>
                </p>
              </div>
            </div>

            {operatorsLoading ? (
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Loader2 size={16} className="animate-spin" />
                Loading active operators...
              </div>
            ) : operatorsError ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                <span>{operatorsError}</span>
                <button
                  type="button"
                  onClick={() => void loadOperators()}
                  className="shrink-0 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            ) : eligibleOperators.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="font-semibold">
                  No eligible active operators in this area.
                </p>
                <p className="mt-1 text-xs">
                  Assign this area to an active operator (and make sure the
                  operator is active and not already assigned to this request)
                  before assigning the request.
                </p>
                <Link
                  href="/admin/operators"
                  className="mt-3 inline-block rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700"
                >
                  Manage Operators
                </Link>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="assign-operator-select"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Select Operator (same area, active only)
                </label>
                <select
                  id="assign-operator-select"
                  value={selectedOperatorId}
                  onChange={(e) => setSelectedOperatorId(e.target.value)}
                  disabled={assigning}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-800 dark:bg-slate-900 dark:focus:ring-green-900"
                >
                  <option value="">-- Select operator --</option>
                  {eligibleOperators.map((op) => (
                    <option key={op._id} value={op._id}>
                      {op.name} — {op.assignedAreaId?.name || "Area"} ·{" "}
                      {op.pendingWorkload ?? op.assignedRequestCount ?? 0}{" "}
                      pending
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Operators are sorted by lowest pending workload. Only active
                  operators assigned to{" "}
                  <span className="font-medium">
                    {assignTarget.areaId?.name || "this area"}
                  </span>{" "}
                  can be selected.
                </p>
              </div>
            )}

            {assignError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{assignError}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setAssignTarget(null)}
                disabled={assigning}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleAssign()}
                disabled={
                  assigning ||
                  operatorsLoading ||
                  eligibleOperators.length === 0
                }
                className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assigning && <Loader2 size={16} className="animate-spin" />}
                {assigning
                  ? "Assigning..."
                  : assignTarget.operatorId
                    ? "Reassign Operator"
                    : "Assign Operator"}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ======================================
          REQUEST DETAILS MODAL
      ====================================== */}

      <Modal
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title={`Request ${viewTarget?.requestNumber ?? ""}`}
        description="Full request details, assignment history and status timeline"
        className="max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        {viewTarget && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Customer
                </p>
                <p className="mt-1.5 font-medium text-slate-800 dark:text-slate-100">
                  {viewTarget.customerId?.name || "Unknown"}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  {viewTarget.customerId?.email || "N/A"}
                </p>
                {viewTarget.customerId?.phone && (
                  <p className="text-slate-500 dark:text-slate-400">
                    {viewTarget.customerId.phone}
                  </p>
                )}
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Pickup &amp; Area
                </p>
                <p className="mt-1.5 text-slate-800 dark:text-slate-100">
                  {viewTarget.pickupAddress}
                </p>
                <p className="mt-1 text-slate-500 dark:text-slate-400">
                  Area: {viewTarget.areaId?.name || "N/A"}
                  {viewTarget.areaId?.city
                    ? `, ${viewTarget.areaId.city}`
                    : ""}
                </p>
                <p className="mt-1 text-slate-500 dark:text-slate-400">
                  Preferred: {formatDate(viewTarget.preferredDate)} ·{" "}
                  {viewTarget.preferredTimeSlot}
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Current Assignment
                </p>
                {viewTarget.operatorId ? (
                  <div className="mt-1.5">
                    <p className="font-medium text-slate-800 dark:text-slate-100">
                      {viewTarget.operatorId.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {viewTarget.operatorId.email}
                      {viewTarget.operatorId.phone
                        ? ` · ${viewTarget.operatorId.phone}`
                        : ""}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Operator Area:{" "}
                      {viewTarget.operatorId.assignedAreaId?.name ||
                        "Unassigned"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Pending Workload:{" "}
                      {viewTarget.operatorId.pendingWorkload ?? 0}
                    </p>
                  </div>
                ) : (
                  <p className="mt-1.5 font-medium text-amber-700 dark:text-amber-300">
                    Not assigned — waiting for manual assignment
                  </p>
                )}
              </div>
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Fee &amp; Status
                </p>
                <p className="mt-1.5 text-slate-800 dark:text-slate-100">
                  Estimated: {formatCurrency(viewTarget.estimatedFee)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Final: {formatCurrency(viewTarget.finalFee)}
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                    statusStyles[viewTarget.status] ||
                    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {viewTarget.status.replaceAll("_", " ")}
                </span>
                {viewTarget.rejectionReason && (
                  <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                    Rejected: {viewTarget.rejectionReason}
                  </p>
                )}
              </div>
            </div>

            {/* ITEMS */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                Waste Items ({viewTarget.items.length})
              </p>
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Est. Weight</th>
                      <th className="px-3 py-2">Unit Price</th>
                      <th className="px-3 py-2">Actual Weight</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {viewTarget.items.map((item, index) => (
                      <tr key={`${item.categoryId}-${index}`}>
                        <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-100">
                          {item.categoryNameSnapshot}
                        </td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                          {item.estimatedWeightKg} kg
                        </td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                          {formatCurrency(item.unitPriceSnapshot)}
                        </td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                          {item.actualWeightKg > 0
                            ? `${item.actualWeightKg} kg`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ASSIGNMENT HISTORY */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                Assignment History (
                {viewTarget.assignmentHistory?.length ?? 0})
              </p>
              {viewTarget.assignmentHistory &&
              viewTarget.assignmentHistory.length > 0 ? (
                <div className="space-y-2">
                  {viewTarget.assignmentHistory.map((entry, index) => (
                    <div
                      key={`${entry.assignedAt}-${index}`}
                      className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            entry.method === "AUTO"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                              : "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                          }`}
                        >
                          {entry.method}
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-100">
                          {getOperatorName(entry.operatorId)}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          by {getActorName(entry.assignedBy)}
                        </span>
                        <span className="ml-auto text-xs text-slate-400">
                          {formatDateTime(entry.assignedAt)}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                          {entry.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No operator assignment recorded yet.
                </p>
              )}
            </div>

            {/* STATUS HISTORY */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                Status History ({viewTarget.statusHistory?.length ?? 0})
              </p>
              {viewTarget.statusHistory &&
              viewTarget.statusHistory.length > 0 ? (
                <div className="space-y-2">
                  {viewTarget.statusHistory.map((entry, index) => (
                    <div
                      key={`${entry.status}-${index}`}
                      className="flex flex-wrap items-start gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          statusStyles[entry.status] ||
                          "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {entry.status.replaceAll("_", " ")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {entry.note || "Status updated"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          By{" "}
                          {typeof entry.changedBy === "string"
                            ? entry.changedBy
                            : entry.changedBy?.name || entry.role}{" "}
                          ({entry.role})
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">
                        {formatDateTime(entry.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No status history recorded.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => openAssignModal(viewTarget)}
                disabled={
                  !ASSIGNABLE_STATUSES.includes(viewTarget.status)
                }
                className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <UserCheck size={16} />
                {viewTarget.operatorId ? "Reassign Operator" : "Assign Operator"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
