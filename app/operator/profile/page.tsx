
"use client";

import { useState } from "react";
import {
  Camera,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

export default function OperatorProfilePage() {
  const [name, setName] = useState("EcoNexa Operator");
  const [phone, setPhone] = useState("+880 1XXX-XXXXXX");

  const email = "operator@example.com";
  const area = "Panchlaish, Chattogram";

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <p className="text-sm font-medium text-green-700">
            Operator Workspace
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View your operator information and manage editable profile details.
          </p>
        </div>

        {/* Profile Header */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-green-700 via-green-600 to-emerald-400" />

          <div className="px-5 pb-6">
            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-green-100 text-green-700 shadow-sm">
                <UserRound size={42} />
              </div>

              <div className="pb-1">
                <h2 className="text-xl font-bold text-slate-900">
                  {name}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  EcoNexa Collection Operator
                </p>
              </div>

              <span className="w-fit rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 sm:ml-auto">
                <ShieldCheck className="mr-1 inline" size={14} />
                Active Operator
              </span>
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Update the information you are allowed to edit.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert("Demo only — profile API will be connected later.");
            }}
            className="mt-5 grid gap-5 sm:grid-cols-2"
          >
            {/* Name */}
            <label className="text-sm font-medium text-slate-700">
              Full Name

              <div className="relative mt-2">
                <UserRound
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />

                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 outline-none focus:border-green-500"
                />
              </div>
            </label>

            {/* Email */}
            <label className="text-sm font-medium text-slate-700">
              Email Address

              <div className="relative mt-2">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />

                <input
                  value={email}
                  readOnly
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-slate-500"
                />
              </div>
            </label>

            {/* Phone */}
            <label className="text-sm font-medium text-slate-700">
              Phone Number

              <div className="relative mt-2">
                <Phone
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />

                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 outline-none focus:border-green-500"
                />
              </div>
            </label>

            {/* Area */}
            <label className="text-sm font-medium text-slate-700">
              Assigned Area

              <div className="relative mt-2">
                <MapPin
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />

                <input
                  value={area}
                  readOnly
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-slate-500"
                />
              </div>
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
              >
                Save Profile
              </button>
            </div>
          </form>
        </section>

        {/* Notice */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Camera className="mr-2 inline" size={16} />
          Profile image upload and account security settings can be
          connected after the backend APIs are ready.
        </div>
      </div>
    </main>
  );
}
