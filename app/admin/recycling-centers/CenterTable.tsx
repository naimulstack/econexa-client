
"use client";

import {
  Eye,
  Pencil,
  Trash2,
  MapPin,
  Phone,
  Recycle,
  Building2,
} from "lucide-react";

import type { RecyclingCenter } from "@/lib/api/admin-recycling-center";

interface CenterTableProps {
  centers: RecyclingCenter[];
  loading: boolean;
  page: number;
  limit: number;
  onView: (center: RecyclingCenter) => void;
  onEdit: (center: RecyclingCenter) => void;
  onDelete: (center: RecyclingCenter) => void;
}

export default function CenterTable({
  centers,
  loading,
  page,
  limit,
  onView,
  onEdit,
  onDelete,
}: CenterTableProps) {
  // Get Area Name Safely
  const getAreaName = (
    areaId: RecyclingCenter["areaId"] | null | undefined,
  ) => {
    if (!areaId) return "Unknown Area";

    if (typeof areaId === "string") {
      return "Area details unavailable";
    }

    return areaId.name || "Unknown Area";
  };

  // Get Categories Safely
  const getCategories = (
    categoryIds?: RecyclingCenter["acceptedCategoryIds"] | null,
  ) => {
    if (!Array.isArray(categoryIds) || categoryIds.length === 0) {
      return [];
    }

    return categoryIds
      .filter((category) => category !== null && category !== undefined)
      .map((category, index) => {
        if (typeof category === "string") {
          return {
            id: category || `category-${index}`,
            name: "Category",
          };
        }

        return {
          id: category._id || `category-${index}`,
          name: category.name || "Unknown Category",
        };
      });
  };

  // Loading State
  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-14 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
      </div>
    );
  }

  // Empty State
  if (!Array.isArray(centers) || centers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 dark:bg-green-950/40">
          <Recycle className="h-8 w-8 text-green-600 dark:text-green-400" />
        </div>

        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          No Recycling Centers Found
        </h3>

        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          There are no recycling centers to display.
          Try changing your filters or add a new center.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
            <tr>
              {[
                "#",
                "Center Name",
                "Address",
                "Area",
                "Contact",
                "Accepted Categories",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {centers.map((center, index) => {
              const categories = getCategories(
                center.acceptedCategoryIds,
              );

              return (
                <tr
                  key={center._id}
                  className="transition-colors hover:bg-green-50/40 dark:hover:bg-green-950/40"
                >
                  <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">
                    {(page - 1) * limit + index + 1}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 dark:bg-green-900/50">
                        <Building2 className="h-5 w-5 text-green-700 dark:text-green-300" />
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {center.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          ID: {center._id?.slice(-8) || "N/A"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="max-w-[220px] px-5 py-4">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />

                      <span className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                        {center.address || "Address unavailable"}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                      {getAreaName(center.areaId)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {center.contactPhone ? (
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <Phone className="h-4 w-4 text-slate-400" />
                        {center.contactPhone}
                      </div>
                    ) : (
                      <span className="text-sm text-slate-400">
                        Not provided
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex max-w-[200px] flex-wrap gap-1.5">
                      {categories.length > 0 ? (
                        <>
                          {categories.slice(0, 2).map((category) => (
                            <span
                              key={category.id}
                              className="rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-950/40 dark:text-green-300"
                            >
                              {category.name}
                            </span>
                          ))}

                          {categories.length > 2 && (
                            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              +{categories.length - 2} more
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-slate-400">
                          No categories
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        center.isActive
                          ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                          : "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          center.isActive
                            ? "bg-green-600"
                            : "bg-red-500"
                        }`}
                      />

                      {center.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onView(center)}
                        title="View Details"
                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(center)}
                        title="Edit Center"
                        className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950/40"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(center)}
                        title="Delete Center"
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Showing {centers.length} centers on this page
      </div>
    </div>
  );
}
