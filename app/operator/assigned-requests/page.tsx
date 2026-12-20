
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

const data = [
  {
    id: "ECN-1024",
    name: "Rahim Ahmed",
    address: "Panchlaish, Chattogram",
    category: "Plastic",
    weight: "5 kg",
    date: "20 Dec 2026",
    time: "10:30 AM",
    status: "PICKUP_ASSIGNED",
  },
  {
    id: "ECN-1023",
    name: "Nusrat Jahan",
    address: "GEC Circle, Chattogram",
    category: "Paper",
    weight: "3 kg",
    date: "20 Dec 2026",
    time: "12:00 PM",
    status: "CONFIRMED",
  },
  {
    id: "ECN-1021",
    name: "Tanvir Hasan",
    address: "Nasirabad, Chattogram",
    category: "Organic",
    weight: "8 kg",
    date: "21 Dec 2026",
    time: "09:00 AM",
    status: "PICKUP_ASSIGNED",
  },
  {
    id: "ECN-1018",
    name: "Maliha Chowdhury",
    address: "Khulshi, Chattogram",
    category: "Plastic",
    weight: "4 kg",
    date: "19 Dec 2026",
    time: "11:00 AM",
    status: "PICKED_UP",
  },
  {
    id: "ECN-1016",
    name: "Sajid Karim",
    address: "Agrabad, Chattogram",
    category: "Metal",
    weight: "6 kg",
    date: "18 Dec 2026",
    time: "02:00 PM",
    status: "DELIVERED",
  },
];

const statusStyle: Record<string, string> = {
  PICKUP_ASSIGNED: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  PICKED_UP: "bg-violet-50 text-violet-700",
  DELIVERED: "bg-green-50 text-green-700",
};

export default function AssignedRequestsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const rows = useMemo(
    () =>
      data.filter(
        (request) =>
          (filter === "ALL" || request.status === filter) &&
          `${request.id} ${request.name} ${request.address} ${request.category}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [search, filter],
  );

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <p className="text-sm font-medium text-green-700">
            Operator Workspace
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            My Assigned Requests
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review and manage collection requests assigned to you.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Total Requests</p>
            <p className="mt-2 text-2xl font-bold">05</p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Awaiting Pickup</p>
            <p className="mt-2 text-2xl font-bold text-amber-600">
              03
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="mt-2 text-2xl font-bold text-green-600">
              01
            </p>
          </div>
        </div>

        {/* Request Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Assigned Task List
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and filter your assigned requests.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={17}
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search request or customer..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-green-500 sm:w-64"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-green-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PICKUP_ASSIGNED">Pickup Assigned</option>
                <option value="PICKED_UP">Picked Up</option>
                <option value="DELIVERED">Delivered</option>
              </select>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Request ID",
                    "Customer",
                    "Pickup Location",
                    "Waste",
                    "Schedule",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} className="px-4 py-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {rows.map((request) => (
                  <tr key={request.id}>
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {request.id}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {request.name}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {request.address}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {request.category}
                      <span className="block text-xs text-slate-400">
                        {request.weight} estimated
                      </span>
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        {request.date}
                      </span>

                      <span className="text-xs text-slate-400">
                        {request.time}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          statusStyle[request.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {request.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <Link
                        href={`/operator/assigned-requests/${request.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-green-700"
                      >
                        Open
                        <ArrowUpRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {rows.length === 0 && (
              <p className="py-12 text-center text-sm text-slate-500">
                No matching requests found.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
