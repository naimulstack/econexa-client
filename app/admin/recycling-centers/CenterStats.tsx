
"use client";

import {
  Building2,
  CheckCircle2,
  MapPin,
  XCircle,
} from "lucide-react";

import type { RecyclingCenter } from "@/lib/api/admin-recycling-center";

interface CenterStatsProps {
  centers: RecyclingCenter[];
  totalCenters?: number;
}

export default function CenterStats({
  centers,
  totalCenters,
}: CenterStatsProps) {
  const activeCenters = centers.filter(
    (center) => center.isActive,
  ).length;

  const inactiveCenters = centers.filter(
    (center) => !center.isActive,
  ).length;

  const coveredAreas = new Set(
    centers.map((center) =>
      typeof center.areaId === "string"
        ? center.areaId
        : center.areaId?._id,
    ),
  ).size;

  const stats = [
    {
      title: "Total Centers",
      value: totalCenters ?? centers.length,
      icon: Building2,
      iconBg: "bg-blue-100 dark:bg-blue-900/50",
      iconColor: "text-blue-600 dark:text-blue-400",
      description: "Registered recycling centers",
    },
    {
      title: "Active Centers",
      value: activeCenters,
      icon: CheckCircle2,
      iconBg: "bg-green-100 dark:bg-green-900/50",
      iconColor: "text-green-600 dark:text-green-400",
      description: "Currently operational",
    },
    {
      title: "Inactive Centers",
      value: inactiveCenters,
      icon: XCircle,
      iconBg: "bg-red-100 dark:bg-red-900/50",
      iconColor: "text-red-500",
      description: "Currently unavailable",
    },
    {
      title: "Areas Covered",
      value: coveredAreas,
      icon: MapPin,
      iconBg: "bg-purple-100 dark:bg-purple-900/50",
      iconColor: "text-purple-600 dark:text-purple-400",
      description: "Unique service areas",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-3xl font-bold tracking-tight text-[#14532D] dark:text-green-200">
                  {stat.value}
                </h3>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.iconBg}`}
              >
                <Icon
                  className={`h-6 w-6 ${stat.iconColor}`}
                />
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
