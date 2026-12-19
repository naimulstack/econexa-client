
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  Eye,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarDays,
  MapPin,
  Filter,
  Loader2,
} from "lucide-react";

import {
  getAllRequests,
  type AdminRequest,
} from "@/lib/api/admin-request";

const statuses = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-amber-100 text-amber-700",
  APPROVED: "bg-blue-100 text-blue-700",
  REJECTED: "bg-red-100 text-red-700",
  SCHEDULED: "bg-indigo-100 text-indigo-700",
  COLLECTED: "bg-purple-100 text-purple-700",
  AWAITING_PAYMENT: "bg-orange-100 text-orange-700",
  PAID: "bg-emerald-100 text-emerald-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllRequests({
        search,
        status: status === "ALL" ? undefined : status,
        limit: 100,
      });

      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load requests",
      );
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequests();
    }, 400);

    return () => clearTimeout(timer);
  }, [fetchRequests]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const stats = [
    {
      title: "Total Requests",
      value: requests.length,
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending",
      value: requests.filter((r) => r.status === "REQUESTED").length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Approved",
      value: requests.filter((r) => r.status === "APPROVED").length,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Rejected",
      value: requests.filter((r) => r.status === "REJECTED").length,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-green-600">
            EcoNexa / Admin
          </p>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Pickup Requests
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage customer waste collection requests.
          </p>
        </div>

        <button
          onClick={fetchRequests}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {stat.value}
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

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by request number..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div className="relative lg:w-64">
            <Filter
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-green-500"
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Request Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">
              All Requests
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Customer pickup request records
            </p>
          </div>

          <span className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
            {requests.length} Records
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-green-600" size={30} />
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="font-medium text-red-600">{error}</p>

            <button
              onClick={fetchRequests}
              className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto text-slate-300" size={42} />

            <h3 className="mt-4 font-semibold text-slate-800">
              No requests found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              No pickup requests match your search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Request</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Pickup Date</th>
                  <th className="px-5 py-4">Area</th>
                  <th className="px-5 py-4">Estimated Fee</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {requests.map((request) => (
                  <tr
                    key={request._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {request.requestNumber}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(request.createdAt)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {request.customerId?.name || "Unknown"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {request.customerId?.email || "N/A"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <CalendarDays size={15} />
                        {formatDate(request.preferredDate)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <MapPin size={15} />
                        {request.areaId?.name || "N/A"}
                      </div>
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      ৳{request.estimatedFee.toLocaleString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[request.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {request.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/requests/${request._id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                      >
                        <Eye size={15} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
