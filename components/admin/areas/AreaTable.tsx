"use client";

import { Eye, MapPin, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Area } from "@/lib/api/admin-area";

interface AreaTableProps {
  areas: Area[];
  startIndex: number;
  onView: (area: Area) => void;
  onEdit: (area: Area) => void;
  onDelete: (area: Area) => void;
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function AreaTable({
  areas,
  startIndex,
  onView,
  onEdit,
  onDelete,
}: AreaTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase tracking-wider text-[#64748B]">
              <th className="px-5 py-3.5 font-semibold">#</th>
              <th className="px-5 py-3.5 font-semibold">Area Name</th>
              <th className="px-5 py-3.5 font-semibold">Description</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold">Created Date</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {areas.map((area, index) => (
              <tr
                key={area._id}
                className="transition-colors hover:bg-[#F0FDF4]/50"
              >
                <td className="px-5 py-4 text-xs font-medium text-[#64748B]">
                  {startIndex + index + 1}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#1E293B]">
                        {area.name}
                      </p>
                      <p className="text-xs text-[#64748B]">{area.city}</p>
                    </div>
                  </div>
                </td>
                <td className="max-w-xs px-5 py-4">
                  <p className="truncate text-[#475569]">
                    {area.description || "No description provided"}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <Badge variant={area.isActive ? "default" : "warning"}>
                    {area.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="px-5 py-4 text-xs text-[#64748B]">
                  {formatDate(area.createdAt)}
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onView(area)}
                      title="View area details"
                      className="rounded-lg border border-[#E2E8F0] p-2 text-[#475569] transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#2563EB]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(area)}
                      title="Edit area"
                      className="rounded-lg border border-[#E2E8F0] p-2 text-[#475569] transition hover:border-green-200 hover:bg-[#F0FDF4] hover:text-[#16A34A]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(area)}
                      title="Delete or deactivate area"
                      className="rounded-lg border border-[#E2E8F0] p-2 text-[#475569] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="divide-y divide-[#E2E8F0] md:hidden">
        {areas.map((area, index) => (
          <div key={area._id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1E293B]">
                    {startIndex + index + 1}. {area.name}
                  </p>
                  <p className="text-xs text-[#64748B]">{area.city}</p>
                </div>
              </div>
              <Badge variant={area.isActive ? "default" : "warning"}>
                {area.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>

            <p className="text-xs leading-5 text-[#475569]">
              {area.description || "No description provided"}
            </p>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-[#64748B]">
                Created {formatDate(area.createdAt)}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onView(area)}
                  aria-label="View area"
                  className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569]"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(area)}
                  aria-label="Edit area"
                  className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#16A34A]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(area)}
                  aria-label="Delete area"
                  className="rounded-lg border border-[#E2E8F0] p-1.5 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
