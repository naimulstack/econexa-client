
"use client";

import { useMemo, useState } from "react";
import { Download, Search, History } from "lucide-react";

const records = [
  {
    id: "ECN-1016",
    customer: "Sajid Karim",
    category: "Metal",
    weight: "6.2 kg",
    date: "18 Dec 2026",
    status: "DELIVERED",
  },
  {
    id: "ECN-1014",
    customer: "Ayesha Rahman",
    category: "Paper",
    weight: "3.8 kg",
    date: "17 Dec 2026",
    status: "DELIVERED",
  },
  {
    id: "ECN-1010",
    customer: "Imran Hossain",
    category: "Plastic",
    weight: "4.1 kg",
    date: "15 Dec 2026",
    status: "DELIVERED",
  },
  {
    id: "ECN-1008",
    customer: "Mitu Akter",
    category: "Organic",
    weight: "—",
    date: "14 Dec 2026",
    status: "DELIVERY_FAILED",
  },
];

export default function CollectionHistoryPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const filteredRecords = useMemo(
    () =>
      records.filter(
        (record) =>
          (status === "ALL" || record.status === status) &&
          `${record.id} ${record.customer} ${record.category}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [search, status],
  );

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-green-700">
              Operator Workspace
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-900">
              Collection History
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review your previously completed and failed collection tasks.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
          >
            <Download size={16} />
            Export (Coming Later)
          </button>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Metric label="Total Records" value="04" />
          <Metric label="Delivered" value="03" />
          <Metric label="Collected Weight" value="14.1 kg" />
        </div>

        {/* History Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Past Collections
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your collection activity records
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search history..."
                  className="rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-green-500"
                />
              </div>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              >
                <option value="ALL">All Statuses</option>
                <option value="DELIVERED">Delivered</option>
                <option value="DELIVERY_FAILED">Delivery Failed</option>
              </select>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Request ID",
                    "Customer",
                    "Category",
                    "Actual Weight",
                    "Date",
                    "Status",
                  ].map((heading) => (
                    <th key={heading} className="px-4 py-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {record.id}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {record.customer}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {record.category}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {record.weight}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {record.date}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          record.status === "DELIVERED"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {record.status.replaceAll("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredRecords.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">
                No records found.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <History size={16} />
        {label}
      </div>

      <p className="mt-2 text-2xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}
