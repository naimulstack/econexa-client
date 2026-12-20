
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Phone,
  CalendarDays,
  Package,
  UserRound,
  Image as ImageIcon,
} from "lucide-react";

export default function RequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          href="/operator/assigned-requests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-green-700"
        >
          <ArrowLeft size={16} />
          Back to Assigned Requests
        </Link>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-green-700">
              Request Details
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-900">
              {id}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review the pickup information and collection instructions.
            </p>
          </div>

          <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
            PICKUP ASSIGNED
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Request Information */}
          <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h2 className="font-semibold text-slate-900">
                Pickup Information
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Info
                  icon={<UserRound size={17} />}
                  label="Customer"
                  value="Rahim Ahmed"
                />

                <Info
                  icon={<Phone size={17} />}
                  label="Contact"
                  value="+880 1XXX-XXXXXX"
                />

                <Info
                  icon={<MapPin size={17} />}
                  label="Pickup Address"
                  value="Panchlaish, Chattogram"
                />

                <Info
                  icon={<CalendarDays size={17} />}
                  label="Scheduled Pickup"
                  value="20 Dec 2026, 10:30 AM"
                />
              </div>
            </div>

            <hr className="border-slate-100" />

            <div>
              <h2 className="font-semibold text-slate-900">
                Waste Information
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Info
                  icon={<Package size={17} />}
                  label="Category"
                  value="Plastic Waste"
                />

                <Info
                  icon={<Package size={17} />}
                  label="Estimated Weight"
                  value="5 kg"
                />
              </div>

              <p className="mt-4 text-sm text-slate-500">
                Customer Instructions
              </p>

              <p className="mt-1 text-sm text-slate-700">
                Please call before arriving. Waste is packed and kept
                near the main entrance.
              </p>
            </div>

            <hr className="border-slate-100" />

            <div>
              <h2 className="font-semibold text-slate-900">
                Customer Waste Photo
              </h2>

              <div className="mt-3 flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                <div className="text-center">
                  <ImageIcon className="mx-auto" size={28} />
                  <p className="mt-2 text-xs">
                    Waste image will appear here
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Collection Action */}
          <aside className="h-fit space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h2 className="font-semibold text-slate-900">
                Collection Action
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Update this request when you perform the task.
              </p>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              Update Status

              <select className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                <option value="PICKUP_ASSIGNED">Pickup Assigned</option>
                <option value="PICKED_UP">Picked Up</option>
                <option value="IN_TRANSIT">In Transit</option>
                <option value="DELIVERED">Delivered</option>
                <option value="DELIVERY_FAILED">Delivery Failed</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Operator Note

              <textarea
                rows={3}
                placeholder="Add a collection note..."
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-green-500"
              />
            </label>

            <button
              type="button"
              className="w-full rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Save Status (API Coming Later)
            </button>

            <p className="text-xs text-slate-400">
              This is a UI preview. Status changes are not saved yet.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 text-green-700">{icon}</span>

      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-medium text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}
