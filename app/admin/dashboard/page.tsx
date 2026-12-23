"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Layers,
  MapPin,
  Recycle,
  RefreshCw,
  Scale,
  Truck,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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
import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";
import type { PaymentStatus, RequestStatus } from "@/lib/types";

interface AdminAnalytics {
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycledWaste: number;
    totalRevenue: number;
  };
  charts: {
    monthlyRequests: { month: string; requests: number }[];
    monthlyRevenue: { month: string; revenue: number }[];
    categoryDistribution: { name: string; value: number }[];
    recycledVsNonRecycled: { name: string; value: number }[];
    statusDistribution: { status: string; count: number }[];
  };
  recentRequests: {
    _id: string;
    requestNumber: string;
    status: RequestStatus;
    paymentStatus: PaymentStatus;
    estimatedFee: number;
    finalFee: number;
    createdAt: string;
    customerId?: { name: string; email: string } | null;
    areaId?: { name: string } | null;
  }[];
}

const CHART_COLORS = [
  "#16A34A",
  "#2563EB",
  "#0D9488",
  "#22C55E",
  "#8B5CF6",
  "#F59E0B",
  "#EF4444",
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function AdminDashboardPage() {
  const chart = useChartTheme();
  const { userProfile } = useAuth();
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Session expired. Please sign in again.");
      const res = await apiClient<AdminAnalytics>("/dashboard/admin", { token });
      setData(res.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load admin dashboard analytics",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const token = await getAuthToken();
        if (!token) {
          throw new Error("Session expired. Please sign in again.");
        }
        const res = await apiClient<AdminAnalytics>("/dashboard/admin", {
          token,
        });
        if (active) {
          setData(res.data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load admin dashboard analytics",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const summary = data?.summary;

  const statCards = summary
    ? [
        {
          label: "Total Customers",
          value: summary.totalCustomers.toLocaleString(),
          icon: Users,
          accent: "bg-[#DCFCE7] text-[#16A34A] dark:bg-green-900/50 dark:text-green-400",
        },
        {
          label: "Total Operators",
          value: summary.totalOperators.toLocaleString(),
          icon: Truck,
          accent: "bg-[#DBEAFE] text-[#2563EB] dark:text-blue-400 dark:bg-blue-900/40",
        },
        {
          label: "Total Requests",
          value: summary.totalRequests.toLocaleString(),
          icon: ClipboardList,
          accent: "bg-emerald-100 text-[#14532D] dark:bg-emerald-900/50 dark:text-green-200",
        },
        {
          label: "Pending Requests",
          value: summary.pendingRequests.toLocaleString(),
          icon: Clock,
          accent: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
        },
        {
          label: "Scheduled Pickups",
          value: summary.scheduledPickups.toLocaleString(),
          icon: CalendarClock,
          accent: "bg-blue-100 text-[#2563EB] dark:text-blue-400 dark:bg-blue-900/50",
        },
        {
          label: "Completed Requests",
          value: summary.completedRequests.toLocaleString(),
          icon: CheckCircle2,
          accent: "bg-[#DCFCE7] text-[#16A34A] dark:bg-green-900/50 dark:text-green-400",
        },
        {
          label: "Total Waste Collected",
          value: `${summary.totalWasteCollected.toFixed(1)} kg`,
          icon: Scale,
          accent: "bg-teal-100 text-[#0D9488] dark:text-teal-400 dark:bg-teal-900/50",
        },
        {
          label: "Total Recycled Waste",
          value: `${summary.totalRecycledWaste.toFixed(1)} kg`,
          icon: Recycle,
          accent: "bg-[#DCFCE7] text-[#15803D] dark:bg-green-900/50 dark:text-green-400",
        },
        {
          label: "Total Revenue",
          value: `৳${summary.totalRevenue.toLocaleString()}`,
          icon: DollarSign,
          accent: "bg-purple-100 text-[#8B5CF6] dark:text-violet-400 dark:bg-purple-900/50",
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#14532D] via-[#166534] to-[#16A34A] p-6 text-white shadow-sm sm:p-8"
      >
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-emerald-200">
              Admin Command Center
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              Welcome back, {userProfile?.name ?? "Admin"}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-emerald-100/85">
              Monitor live waste collections, recycling outcomes, revenue, and
              platform requests in real time.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="outline"
              onClick={() => void loadAnalytics()}
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Link href="/admin/requests">
              <Button className="bg-white text-[#14532D] hover:bg-emerald-50 dark:bg-slate-900 dark:text-green-200 dark:hover:bg-emerald-950/40">
                Manage Requests
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Quick Links */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {[
          { label: "Categories", href: "/admin/categories", icon: Layers },
          { label: "Operators", href: "/admin/operators", icon: Users },
          { label: "Service Areas", href: "/admin/areas", icon: MapPin },
          { label: "All Requests", href: "/admin/requests", icon: ClipboardList },
        ].map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-sm font-medium text-[#1E293B] transition hover:-translate-y-0.5 hover:border-[#16A34A]/40 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#16A34A] transition group-hover:bg-[#16A34A] group-hover:text-white dark:bg-green-950/40 dark:text-green-400">
                <Icon className="h-4 w-4" />
              </div>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </motion.div>

      {/* Loading / Error */}
      {loading && (
        <div className="space-y-6">
          <DashboardCardSkeleton count={8} />
          <TableSkeleton rows={5} />
        </div>
      )}

      {!loading && error && (
        <ErrorState message={error} onRetry={() => void loadAnalytics()} />
      )}

      {!loading && !error && data && (
        <>
          {/* 9 Summary Cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  variants={itemVariants}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="h-full transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center justify-between p-5">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                          {card.label}
                        </p>
                        <p className="mt-2 text-2xl font-bold text-[#14532D] dark:text-green-200">
                          {card.value}
                        </p>
                      </div>
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.accent}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Collection Requests</CardTitle>
                <CardDescription>
                  Pickup request volume across recent months
                </CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {data.charts.monthlyRequests.length === 0 ? (
                  <EmptyState
                    title="No request history yet"
                    description="Monthly trends will appear once customers submit requests."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.charts.monthlyRequests}>
                      <defs>
                        <linearGradient
                          id="ecoReqGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#16A34A"
                            stopOpacity={0.35}
                          />
                          <stop
                            offset="95%"
                            stopColor="#16A34A"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={chart.gridStroke} />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: chart.tickFill }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: chart.tickFill }} />
                      <Tooltip contentStyle={chart.tooltipContentStyle} labelStyle={chart.tooltipLabelStyle} itemStyle={chart.tooltipItemStyle} />
                      <Area
                        type="monotone"
                        dataKey="requests"
                        stroke="#16A34A"
                        strokeWidth={2.5}
                        fill="url(#ecoReqGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Revenue</CardTitle>
                <CardDescription>
                  Verified SSLCommerz payments (BDT)
                </CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {data.charts.monthlyRevenue.length === 0 ? (
                  <EmptyState
                    title="No revenue data yet"
                    description="Revenue bars will populate after verified payments."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.charts.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chart.gridStroke} />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: chart.tickFill }} />
                      <YAxis tick={{ fontSize: 12, fill: chart.tickFill }} />
                      <Tooltip contentStyle={chart.tooltipContentStyle} labelStyle={chart.tooltipLabelStyle} itemStyle={chart.tooltipItemStyle} />
                      <Bar
                        dataKey="revenue"
                        fill="#2563EB"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Waste by Category (kg)</CardTitle>
                <CardDescription>Collected / estimated weight</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {data.charts.categoryDistribution.length === 0 ? (
                  <EmptyState
                    title="No category data"
                    description="Weight breakdown appears after requests arrive."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.charts.categoryDistribution}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={chart.gridStroke} />
                      <XAxis type="number" tick={{ fontSize: 12, fill: chart.tickFill }} />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={90}
                        tick={{ fontSize: 12, fill: chart.tickFill }}
                      />
                      <Tooltip contentStyle={chart.tooltipContentStyle} labelStyle={chart.tooltipLabelStyle} itemStyle={chart.tooltipItemStyle} />
                      <Bar dataKey="value" fill="#0D9488" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Recycled vs Non-Recycled</CardTitle>
                <CardDescription>Sorted waste outcome (kg)</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {data.charts.recycledVsNonRecycled.every(
                  (d) => d.value === 0,
                ) ? (
                  <EmptyState
                    title="No recycling records"
                    description="Sorting outcomes appear after operators log recycling."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.charts.recycledVsNonRecycled}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={4}
                      >
                        <Cell fill="#16A34A" />
                        <Cell fill="#94A3B8" />
                      </Pie>
                      <Tooltip contentStyle={chart.tooltipContentStyle} labelStyle={chart.tooltipLabelStyle} itemStyle={chart.tooltipItemStyle} />
                      <Legend wrapperStyle={chart.legendStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Request Status Breakdown</CardTitle>
                <CardDescription>Current pipeline distribution</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {data.charts.statusDistribution.length === 0 ? (
                  <EmptyState
                    title="No status data"
                    description="Status distribution updates as requests move forward."
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.charts.statusDistribution}
                        dataKey="count"
                        nameKey="status"
                        outerRadius={85}
                        paddingAngle={2}
                      >
                        {data.charts.statusDistribution.map((entry, idx) => (
                          <Cell
                            key={entry.status}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={chart.tooltipContentStyle} labelStyle={chart.tooltipLabelStyle} itemStyle={chart.tooltipItemStyle} />
                      <Legend wrapperStyle={chart.legendStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Requests Table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>Recent Collection Requests</CardTitle>
                <CardDescription>
                  Latest 5 requests submitted across the platform
                </CardDescription>
              </div>
              <Link href="/admin/requests">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {data.recentRequests.length === 0 ? (
                <EmptyState
                  title="No requests yet"
                  description="Customer pickup requests will appear here once submitted."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs uppercase tracking-wider text-[#64748B] dark:border-slate-700 dark:text-slate-400">
                        <th className="py-3 pr-4 font-medium">Request #</th>
                        <th className="py-3 pr-4 font-medium">Customer</th>
                        <th className="py-3 pr-4 font-medium">Area</th>
                        <th className="py-3 pr-4 font-medium">Fee</th>
                        <th className="py-3 pr-4 font-medium">Status</th>
                        <th className="py-3 font-medium">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-700">
                      {data.recentRequests.map((req) => (
                        <tr
                          key={req._id}
                          className="transition-colors hover:bg-[#F0FDF4]/60 dark:hover:bg-green-950/40"
                        >
                          <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#14532D] dark:text-green-200">
                            {req.requestNumber}
                          </td>
                          <td className="py-3 pr-4 text-[#1E293B] dark:text-slate-100">
                            {req.customerId?.name ?? "—"}
                          </td>
                          <td className="py-3 pr-4 text-[#475569] dark:text-slate-300">
                            {req.areaId?.name ?? "—"}
                          </td>
                          <td className="py-3 pr-4 font-medium text-[#1E293B] dark:text-slate-100">
                            ৳
                            {(req.finalFee > 0
                              ? req.finalFee
                              : req.estimatedFee
                            ).toLocaleString()}
                          </td>
                          <td className="py-3 pr-4">
                            <StatusBadge status={req.status} />
                          </td>
                          <td className="py-3">
                            <StatusBadge status={req.paymentStatus} />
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
