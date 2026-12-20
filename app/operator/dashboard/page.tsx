
"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardList,
  CheckCircle2,
  Clock3,
  Scale,
  Truck,
  CalendarDays,
  MapPin,
  ChevronRight,
  Recycle,
} from "lucide-react";

const stats = [
  {
    label: "Assigned Requests",
    value: "24",
    note: "All assigned tasks",
    icon: ClipboardList,
  },
  {
    label: "Pending Pickups",
    value: "08",
    note: "Need your attention",
    icon: Clock3,
  },
  {
    label: "Completed Collections",
    value: "16",
    note: "This month",
    icon: CheckCircle2,
  },
  {
    label: "Waste Collected",
    value: "128 kg",
    note: "This month",
    icon: Scale,
  },
];

const requests = [
  {
    id: "ECN-1024",
    customer: "Rahim Ahmed",
    address: "Panchlaish, Chattogram",
    category: "Plastic",
    date: "Today, 10:30 AM",
    status: "Pickup assigned",
  },
  {
    id: "ECN-1023",
    customer: "Nusrat Jahan",
    address: "GEC Circle, Chattogram",
    category: "Paper",
    date: "Today, 12:00 PM",
    status: "Confirmed",
  },
  {
    id: "ECN-1021",
    customer: "Tanvir Hasan",
    address: "Nasirabad, Chattogram",
    category: "Organic",
    date: "Tomorrow, 09:00 AM",
    status: "Pickup assigned",
  },
];

export default function OperatorDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-green-700">
              Operator Workspace
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Good morning, Operator 👋
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here’s what’s happening with your collection tasks today.
            </p>
          </div>

          <Link
            href="/operator/assigned-requests"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
          >
            View Assigned Requests
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, note, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  {label}
                </span>

                <span className="rounded-xl bg-green-50 p-2.5 text-green-700">
                  <Icon size={19} />
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-900">
                {value}
              </p>

              <p className="mt-1 text-xs text-slate-500">{note}</p>
            </div>
          ))}
        </section>

        {/* Schedule and Performance */}
        <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">

          {/* Today's Schedule */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Today’s Collection Schedule
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your upcoming pickup assignments
                </p>
              </div>

              <CalendarDays className="text-green-700" size={21} />
            </div>

            <div className="space-y-4">
              {requests.slice(0, 2).map((request) => (
                <div
                  key={request.id}
                  className="flex gap-3 rounded-xl bg-slate-50 p-4"
                >
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-green-500" />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-800">
                        {request.customer}
                      </p>

                      <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                        {request.date}
                      </span>
                    </div>

                    <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                      <MapPin size={14} />
                      {request.address}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      {request.id} · {request.category} Waste
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/operator/assigned-requests"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:text-green-800"
            >
              See All Assignments
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* Monthly Performance */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">
              Monthly Performance
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your collection progress
            </p>

            <div className="mt-6 flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-slate-900">
                  16{" "}
                  <span className="text-base font-medium text-slate-400">
                    / 24
                  </span>
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Requests completed
                </p>
              </div>

              <span className="text-lg font-bold text-green-700">
                67%
              </span>
            </div>

            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[67%] rounded-full bg-green-500" />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-green-50 p-3">
                <Recycle className="text-green-700" size={18} />

                <p className="mt-2 text-lg font-bold text-slate-900">
                  128 kg
                </p>

                <p className="text-xs text-slate-500">Collected</p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3">
                <Truck className="text-blue-700" size={18} />

                <p className="mt-2 text-lg font-bold text-slate-900">
                  12
                </p>

                <p className="text-xs text-slate-500">Pickup Trips</p>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Requests */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between p-5">
            <div>
              <h2 className="font-semibold text-slate-900">
                Recent Assigned Requests
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Quick access to your latest tasks
              </p>
            </div>

            <Link
              href="/operator/assigned-requests"
              className="text-sm font-semibold text-green-700"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Request</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Schedule</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {request.id}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {request.customer}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {request.category}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {request.date}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                        {request.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        href={`/operator/assigned-requests/${request.id}`}
                        className="font-semibold text-green-700"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
