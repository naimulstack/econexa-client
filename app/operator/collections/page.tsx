
"use client";

import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Scale,
  Search,
} from "lucide-react";

const tasks = [
  {
    id: "ECN-1024",
    customer: "Rahim Ahmed",
    category: "Plastic",
    estimated: "5 kg",
    address: "Panchlaish, Chattogram",
    status: "Ready for pickup",
  },
  {
    id: "ECN-1023",
    customer: "Nusrat Jahan",
    category: "Paper",
    estimated: "3 kg",
    address: "GEC Circle, Chattogram",
    status: "Ready for pickup",
  },
  {
    id: "ECN-1021",
    customer: "Tanvir Hasan",
    category: "Organic",
    estimated: "8 kg",
    address: "Nasirabad, Chattogram",
    status: "Scheduled",
  },
];

export default function CollectionsPage() {
  const [search, setSearch] = useState("");

  const filteredTasks = tasks.filter((task) =>
    `${task.id} ${task.customer}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <p className="text-sm font-medium text-green-700">
            Operator Workspace
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Collection Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Record the actual collected waste and submit collection proof.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Metric
            label="Ready for Pickup"
            value="02"
            icon={<ClipboardCheck size={20} />}
          />

          <Metric
            label="In Progress"
            value="01"
            icon={<Scale size={20} />}
          />

          <Metric
            label="Completed Today"
            value="04"
            icon={<CheckCircle2 size={20} />}
          />
        </div>

        {/* Pickup Tasks */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Pickup Tasks
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select a task to record collection information.
              </p>
            </div>

            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-green-500"
              />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {task.id} · {task.customer}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {task.address}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      {task.category} · Estimated {task.estimated} ·{" "}
                      {task.status}
                    </p>
                  </div>

                  <a
                    href="#collection-form"
                    className="w-fit rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700"
                  >
                    Record Collection
                  </a>
                </div>
              </div>
            ))}

            {filteredTasks.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                No tasks found.
              </p>
            )}
          </div>
        </section>

        {/* Collection Form */}
        <section
          id="collection-form"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">
              Collection Record
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Record the collection details below.
            </p>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="grid gap-4 md:grid-cols-2"
          >
            <Field label="Request ID">
              <select className="field">
                <option>ECN-1024</option>
                <option>ECN-1023</option>
                <option>ECN-1021</option>
              </select>
            </Field>

            <Field label="Actual Collected Weight (kg)">
              <input
                className="field"
                type="number"
                min="0"
                step="0.1"
                placeholder="e.g. 4.5"
              />
            </Field>

            <Field label="Collection Status">
              <select className="field">
                <option value="PICKED_UP">Picked Up</option>
                <option value="IN_TRANSIT">In Transit</option>
                <option value="DELIVERED">Delivered</option>
                <option value="DELIVERY_FAILED">
                  Delivery Failed
                </option>
              </select>
            </Field>

            <Field label="Proof Image">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-sm text-slate-500">
                <Camera size={17} />
                Choose Collection Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                />
              </label>
            </Field>

            <div className="md:col-span-2">
              <Field label="Collection Notes">
                <textarea
                  rows={3}
                  className="field"
                  placeholder="Write any notes about this collection..."
                />
              </Field>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
              >
                Submit Collection Record
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between text-green-700">
        {label}
        {icon}
      </div>

      <p className="mt-3 text-2xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  );
}
