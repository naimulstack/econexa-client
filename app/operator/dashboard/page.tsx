"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  Scale,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import {
  DashboardCardSkeleton,
  TableSkeleton,
} from "@/components/shared/PageLoader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useChartTheme } from "@/components/shared/useChartTheme";
import { useAuth } from "@/hooks/useAuth";
import {
  getOperatorDashboard,
  type OperatorDashboardData,
} from "@/lib/api/operator-portal";

const COLORS = ["#16A34A", "#2563EB", "#0D9488", "#22C55E", "#8B5CF6"];

export default function OperatorDashboardPage() {
  const chart = useChartTheme();
  const { userProfile } = useAuth();
  const [data, setData] = useState<OperatorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    getOperatorDashboard()
      .then((res) => setData(res))
      .catch((err: unknown) =>
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard",
        ),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    getOperatorDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load dashboard",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cards = data
    ? [
        {
          label: "Total Assigned",
          value: data.summary.totalAssigned,
          icon: ClipboardList,
          bg: "bg-[#DBEAFE] text-[#2563EB] dark:text-blue-400 dark:bg-blue-900/40",
        },
        {
          label: "New Assigned",
          value: data.summary.newAssigned,
          icon: Sparkles,
          bg: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
        },
        {
          label: "Scheduled Pickups",
          value: data.summary.scheduledPickups,
          icon: CalendarClock,
          bg: "bg-blue-100 text-[#2563EB] dark:text-blue-400 dark:bg-blue-900/50",
        },
        {
          label: "Collected",
          value: data.summary.collectedRequests,
          icon: PackageCheck,
          bg: "bg-teal-100 text-[#0D9488] dark:text-teal-400 dark:bg-teal-900/50",
        },
        {
          label: "Completed",
          value: data.summary.completedRequests,
          icon: CheckCircle2,
          bg: "bg-[#DCFCE7] text-[#16A34A] dark:bg-green-900/50 dark:text-green-400",
        },
        {
          label: "Total Weight",
          value: `${data.summary.totalCollectedWeight.toFixed(1)} kg`,
          icon: Scale,
          bg: "bg-[#F0FDF4] text-[#14532D] dark:bg-green-950/40 dark:text-green-200",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#14532D] to-[#16A34A] p-6 text-white sm:flex-row sm:items-center"
      >
        <div>
          <p className="text-xs uppercase tracking-widest text-emerald-200">
            Operator Portal
          </p>
          <h1 className="mt-1 text-2xl font-bold">
            Welcome, {userProfile?.name ?? "Operator"}
          </h1>
          <p className="mt-1 text-sm text-emerald-100/90">
            Manage assigned pickups, record collected weights, and log
            recycling outcomes.
          </p>
        </div>
        <Link href="/operator/assigned-requests">
          <Button className="bg-white text-[#14532D] hover:bg-emerald-50 dark:bg-slate-900 dark:text-green-200 dark:hover:bg-emerald-950/40">
            View Assigned Requests
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </motion.div>

      {loading && (
        <div className="space-y-6">
          <DashboardCardSkeleton count={6} />
          <TableSkeleton rows={4} />
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Card key={c.label}>
                  <CardContent className="flex items-center justify-between p-5">
                    <div>
                      <p className="text-xs font-medium uppercase text-[#64748B] dark:text-slate-400">
                        {c.label}
                      </p>
                      <p className="mt-2 text-2xl font-bold text-[#14532D] dark:text-green-200">
                        {c.value}
                      </p>
                    </div>
                    <div className={`rounded-xl p-3 ${c.bg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Collected Weight (kg)</CardTitle>
                <CardDescription>
                  Your verified collection volume over time
                </CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                {data.charts.monthlyCollection.length === 0 ? (
                  <EmptyState
                    title="No collection data yet"
                    description="Completed pickups will appear here."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.charts.monthlyCollection}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chart.gridStroke} />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: chart.tickFill }} />
                      <YAxis tick={{ fontSize: 12, fill: chart.tickFill }} />
                      <Tooltip contentStyle={chart.tooltipContentStyle} labelStyle={chart.tooltipLabelStyle} itemStyle={chart.tooltipItemStyle} />
                      <Bar dataKey="weight" fill="#16A34A" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Waste Category Distribution</CardTitle>
                <CardDescription>Collected weight by category</CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                {data.charts.categoryDistribution.length === 0 ? (
                  <EmptyState
                    title="No category data yet"
                    description="Record collections to view category distribution."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.charts.categoryDistribution}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={80}
                        paddingAngle={3}
                      >
                        {data.charts.categoryDistribution.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[idx % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={chart.tooltipContentStyle} labelStyle={chart.tooltipLabelStyle} itemStyle={chart.tooltipItemStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Assigned Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {data.recentRequests.length === 0 ? (
                <EmptyState
                  title="No assigned requests"
                  description="Requests assigned to you by Admin will appear here."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#64748B] dark:border-slate-700 dark:text-slate-400">
                        <th className="py-2.5 pr-4">Request #</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Area</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-700">
                      {data.recentRequests.map((req) => (
                        <tr key={req._id}>
                          <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#14532D] dark:text-green-200">
                            {req.requestNumber}
                          </td>
                          <td className="py-3 pr-4">
                            {req.customerId?.name ?? "—"}
                          </td>
                          <td className="py-3 pr-4 text-[#475569] dark:text-slate-300">
                            {req.areaId?.name ?? "—"}
                          </td>
                          <td className="py-3 pr-4">
                            <StatusBadge status={req.status} />
                          </td>
                          <td className="py-3 text-right">
                            <Link href={`/operator/assigned-requests/${req._id}`}>
                              <Button size="sm" variant="outline">
                                Manage
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
