"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Globe2, MapPin, XCircle } from "lucide-react";

interface AreaStatsProps {
  totalAreas: number;
  activeAreas: number;
  inactiveAreas: number;
}

export function AreaStats({
  totalAreas,
  activeAreas,
  inactiveAreas,
}: AreaStatsProps) {
  const coveragePercent =
    totalAreas > 0 ? Math.round((activeAreas / totalAreas) * 100) : 0;

  const coverageLabel =
    totalAreas === 0
      ? "No Coverage"
      : coveragePercent >= 80
        ? "Optimal"
        : coveragePercent >= 50
          ? "Growing"
          : "Limited";

  const cards = [
    {
      title: "Total Areas",
      value: totalAreas.toString(),
      subtitle: "All registered service zones",
      icon: MapPin,
      iconBg: "bg-[#DBEAFE] text-[#2563EB] dark:text-blue-400 dark:bg-blue-900/40",
      border: "border-[#E2E8F0] dark:border-slate-700",
    },
    {
      title: "Active Areas",
      value: activeAreas.toString(),
      subtitle: "Open for pickup requests",
      icon: CheckCircle2,
      iconBg: "bg-[#DCFCE7] text-[#16A34A] dark:bg-green-900/50 dark:text-green-400",
      border: "border-emerald-200 dark:border-emerald-800",
    },
    {
      title: "Inactive Areas",
      value: inactiveAreas.toString(),
      subtitle: "Temporarily paused zones",
      icon: XCircle,
      iconBg: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
      border: "border-[#E2E8F0] dark:border-slate-700",
    },
    {
      title: "Coverage Status",
      value: `${coveragePercent}%`,
      subtitle: `${coverageLabel} active coverage`,
      icon: Globe2,
      iconBg: "bg-[#F0FDF4] text-[#14532D] dark:bg-green-950/40 dark:text-green-200",
      border: "border-[#E2E8F0] dark:border-slate-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ y: -2 }}
            className={`rounded-2xl border ${card.border} bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:bg-slate-900`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                  {card.title}
                </p>
                <p className="mt-2 text-3xl font-bold text-[#14532D] dark:text-green-200">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">{card.subtitle}</p>
              </div>
              <div className={`rounded-xl p-2.5 ${card.iconBg}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
