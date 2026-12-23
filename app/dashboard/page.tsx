"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ClipboardList,
  Leaf,
  Loader2,
  Package,
  Plus,
  Recycle,
  RefreshCw,
  UserRound,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAuth } from "@/hooks/useAuth";
import { useChartTheme } from "@/components/shared/useChartTheme";
import { getAuthToken } from "@/lib/auth-client";
import {
  getCustomerCategoryStats,
  getCustomerDashboardSummary,
  getCustomerMonthlyWaste,
  getCustomerRecentRequests,
  type CategoryWasteStat,
  type CustomerDashboardSummary,
  type MonthlyWasteStat,
  type RecentCollectionRequest,
} from "@/lib/services/dashboard.service";

const EMPTY_SUMMARY: CustomerDashboardSummary = {
  totalRequests: 0,
  pendingRequests: 0,
  scheduledRequests: 0,
  completedRequests: 0,
  totalWasteCollected: 0,
  totalAmountPaid: 0,
};

const CHART_COLORS = [
  "#16A34A",
  "#2563EB",
  "#0D9488",
  "#8B5CF6",
  "#F59E0B",
  "#EC4899",
];

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

interface DashboardBundle {
  summary: CustomerDashboardSummary | null;
  recentRequests: RecentCollectionRequest[];
  monthlyWaste: MonthlyWasteStat[];
  categoryStats: CategoryWasteStat[];
  failures: string[];
}

async function fetchDashboardBundle(): Promise<DashboardBundle> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Please sign in again to view your dashboard.");
  }

  const [summaryResult, recentResult, monthlyResult, categoryResult] =
    await Promise.allSettled([
      getCustomerDashboardSummary(token),
      getCustomerRecentRequests(token),
      getCustomerMonthlyWaste(token),
      getCustomerCategoryStats(token),
    ]);

  const failures: string[] = [];

  let summary: CustomerDashboardSummary | null = null;
  if (summaryResult.status === "fulfilled") {
    summary = summaryResult.value;
  } else {
    failures.push("Summary");
  }

  let recentRequests: RecentCollectionRequest[] = [];
  if (recentResult.status === "fulfilled") {
    recentRequests = Array.isArray(recentResult.value)
      ? recentResult.value
      : [];
  } else {
    failures.push("Recent requests");
  }

  let monthlyWaste: MonthlyWasteStat[] = [];
  if (monthlyResult.status === "fulfilled") {
    monthlyWaste = Array.isArray(monthlyResult.value)
      ? monthlyResult.value
      : [];
  } else {
    failures.push("Monthly waste");
  }

  let categoryStats: CategoryWasteStat[] = [];
  if (categoryResult.status === "fulfilled") {
    categoryStats = Array.isArray(categoryResult.value)
      ? categoryResult.value
      : [];
  } else {
    failures.push("Category statistics");
  }

  return {
    summary,
    recentRequests,
    monthlyWaste,
    categoryStats,
    failures,
  };
}

function formatMoney(value: number) {
  return `৳${Number(value || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}

function formatWeight(value: number) {
  return `${Number(value || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })} kg`;
}

function formatDate(date?: string) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function readableStatus(status?: string) {
  return (status || "UNKNOWN")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusStyle(status?: string) {
  const styles: Record<string, string> = {
    REQUESTED: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
    APPROVED: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
    PICKUP_ASSIGNED: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300",
    REJECTED: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
    SCHEDULED: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
    COLLECTED: "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
    AWAITING_PAYMENT: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    PAID: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
    COMPLETED: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
    CANCELLED: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  };

  return styles[status || ""] || "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
}

export default function CustomerDashboardPage() {
  const chart = useChartTheme();
  const { userProfile } = useAuth();

  const [summary, setSummary] = useState<CustomerDashboardSummary>(EMPTY_SUMMARY);
  const [recentRequests, setRecentRequests] = useState<RecentCollectionRequest[]>([]);
  const [monthlyWaste, setMonthlyWaste] = useState<MonthlyWasteStat[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryWasteStat[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const bundle = await fetchDashboardBundle();
        if (!active) return;

        if (bundle.summary) {
          setSummary({ ...EMPTY_SUMMARY, ...bundle.summary });
        }
        setRecentRequests(bundle.recentRequests);
        setMonthlyWaste(bundle.monthlyWaste);
        setCategoryStats(bundle.categoryStats);

        if (bundle.failures.length === 4) {
          setError(
            "Dashboard data could not be loaded. Please check your API and authentication.",
          );
        } else if (bundle.failures.length > 0) {
          setError(
            `Some dashboard sections could not load: ${bundle.failures.join(", ")}.`,
          );
        } else {
          setError("");
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Something went wrong.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setError("");

    try {
      const bundle = await fetchDashboardBundle();

      if (bundle.summary) {
        setSummary({ ...EMPTY_SUMMARY, ...bundle.summary });
      }
      setRecentRequests(bundle.recentRequests);
      setMonthlyWaste(bundle.monthlyWaste);
      setCategoryStats(bundle.categoryStats);

      if (bundle.failures.length === 4) {
        setError(
          "Dashboard data could not be loaded. Please check your API and authentication.",
        );
      } else if (bundle.failures.length > 0) {
        setError(
          `Some dashboard sections could not load: ${bundle.failures.join(", ")}.`,
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  const monthlyChartData = useMemo(
    () =>
      monthlyWaste.map((item) => ({
        label: `${MONTH_LABELS[item.month - 1] ?? item.month} ${item.year}`,
        totalWaste: Number(item.totalWaste || 0),
      })),
    [monthlyWaste],
  );

  const stats = [
    {
      title: "Total Requests",
      value: summary.totalRequests.toLocaleString("en-BD"),
      description: "All pickup requests",
      icon: ClipboardList,
      color: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
    },
    {
      title: "Pending Requests",
      value: summary.pendingRequests.toLocaleString("en-BD"),
      description: "Waiting for approval",
      icon: Clock3,
      color: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    },
    {
      title: "Scheduled Requests",
      value: summary.scheduledRequests.toLocaleString("en-BD"),
      description: "Pickup scheduled",
      icon: CalendarDays,
      color: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
    },
    {
      title: "Completed Requests",
      value: summary.completedRequests.toLocaleString("en-BD"),
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
    },
    {
      title: "Waste Collected",
      value: formatWeight(summary.totalWasteCollected),
      description: "Total collected waste",
      icon: Recycle,
      color: "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
    },
    {
      title: "Total Amount Paid",
      value: formatMoney(summary.totalAmountPaid),
      description: "Successful payments",
      icon: Wallet,
      color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-green-600 dark:text-green-400" />
          <p className="font-medium text-slate-600 dark:text-slate-300">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
            <Leaf size={17} />
            EcoNexa Customer Portal
          </div>

          <h1 className="text-2xl font-bold text-green-950 sm:text-3xl dark:text-green-100">
            Welcome back{userProfile?.name ? `, ${userProfile.name}` : ""}!
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage your waste collection and track your environmental impact.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/dashboard/request-pickup"
            className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-green-600/20 transition hover:bg-green-700"
          >
            <Plus size={18} />
            Request Pickup
          </Link>
        </div>
      </motion.div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* PROFILE BANNER */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-800 via-green-700 to-teal-700 p-6 text-white shadow-xl sm:p-8"
      >
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-green-400/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-green-100">
              Your contribution matters!
            </p>

            <h2 className="max-w-xl text-2xl font-bold leading-tight sm:text-3xl">
              Small actions today,
              <br className="hidden sm:block" /> a greener tomorrow.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-green-100">
              Keep recycling, reduce waste, and make your community cleaner with
              EcoNexa.
            </p>

            <Link
              href="/dashboard/request-pickup"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-green-800 transition hover:bg-green-50 dark:bg-slate-900 dark:text-green-200 dark:hover:bg-green-950/40"
            >
              Schedule a Pickup
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="flex h-32 w-32 shrink-0 items-center justify-center self-center rounded-full border border-white/30 bg-white/10 sm:h-40 sm:w-40">
            <Recycle size={76} strokeWidth={1.3} className="text-white" />
          </div>
        </div>
      </motion.div>

      {/* STATISTICS */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-green-950 dark:text-green-100">Your Overview</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Your activity and collection statistics
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {stat.title}
                    </p>
                    <h3 className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {stat.value}
                    </h3>
                    <p className="mt-2 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CHARTS */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* MONTHLY WASTE CHART */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-green-950 dark:text-green-100">
              Waste Collection Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Your monthly collected waste
            </p>
          </div>

          <div className="h-[290px] w-full">
            {monthlyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyChartData}>
                  <defs>
                    <linearGradient
                      id="wasteGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#16A34A"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor="#16A34A"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={chart.gridStroke}
                  />

                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: chart.tickFill }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fontSize: 12, fill: chart.tickFill }}
                    axisLine={false}
                    tickLine={false}
                    width={55}
                  />

                  <Tooltip
                    formatter={(value) => [
                      `${Number(value).toLocaleString()} kg`,
                      "Collected",
                    ]}
                    contentStyle={chart.tooltipContentStyle}
                    labelStyle={chart.tooltipLabelStyle}
                    itemStyle={chart.tooltipItemStyle}
                  />

                  <Area
                    type="monotone"
                    dataKey="totalWaste"
                    stroke="#16A34A"
                    strokeWidth={3}
                    fill="url(#wasteGradient)"
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No monthly collection data available yet. Collected waste will appear here once a pickup is completed." />
            )}
          </div>
        </div>

        {/* CATEGORY CHART */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-green-950 dark:text-green-100">Waste Categories</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Category-wise collected waste
          </p>

          <div className="mt-5 h-[220px]">
            {categoryStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryStats}
                    dataKey="totalWeight"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {categoryStats.map((item, index) => (
                      <Cell
                        key={item.category}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => [
                      `${Number(value).toLocaleString()} kg`,
                      "Weight",
                    ]}
                  contentStyle={chart.tooltipContentStyle}
                    labelStyle={chart.tooltipLabelStyle}
                    itemStyle={chart.tooltipItemStyle}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No category data available yet." />
            )}
          </div>

          {categoryStats.length > 0 && (
            <div className="mt-4 space-y-3">
              {categoryStats.slice(0, 5).map((item, index) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          CHART_COLORS[index % CHART_COLORS.length],
                      }}
                    />
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {item.category}
                    </span>
                  </div>

                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {formatWeight(item.totalWeight)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RECENT REQUESTS */}
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-green-950 dark:text-green-100">
              Recent Pickup Requests
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Track your latest waste collection requests
            </p>
          </div>

          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {recentRequests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-4 font-semibold">Request ID</th>
                  <th className="px-5 py-4 font-semibold">Categories</th>
                  <th className="px-5 py-4 font-semibold">Weight</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Payment</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentRequests.map((request, index) => {
                  const categories = request.items
                    ?.map((item) => item.categoryNameSnapshot)
                    .filter(Boolean)
                    .join(", ");

                  const weight =
                    request.items?.reduce((total, item) => {
                      const actual = Number(item.actualWeightKg || 0);
                      const estimated = Number(item.estimatedWeightKg || 0);
                      return total + (actual > 0 ? actual : estimated);
                    }, 0) || 0;

                  const amount =
                    Number(request.finalFee || 0) > 0
                      ? Number(request.finalFee)
                      : Number(request.estimatedFee || 0);

                  return (
                    <tr
                      key={request._id || request.requestNumber || index}
                      className="transition hover:bg-green-50/50 dark:hover:bg-green-950/40"
                    >
                      <td className="px-5 py-4 font-semibold text-green-700 dark:text-green-300">
                        {request.requestNumber || "N/A"}
                      </td>

                      <td className="max-w-[190px] truncate px-5 py-4 text-slate-600 dark:text-slate-300">
                        {categories || "N/A"}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700 dark:text-slate-200">
                        {formatWeight(weight)}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700 dark:text-slate-200">
                        {formatMoney(amount)}
                      </td>

                      <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                        {formatDate(request.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(request.status)}`}
                        >
                          {readableStatus(request.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {readableStatus(request.paymentStatus)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8">
            <EmptyState message="You haven't submitted any pickup requests yet." />

            <div className="mt-4 text-center">
              <Link
                href="/dashboard/request-pickup"
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
              >
                <Plus size={16} />
                Create Your First Request
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* QUICK ACTIONS */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-green-950 dark:text-green-100">Quick Actions</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickAction
            href="/dashboard/request-pickup"
            icon={<Plus size={22} />}
            title="Request Pickup"
            description="Schedule a new waste collection"
          />

          <QuickAction
            href="/dashboard/requests"
            icon={<Package size={22} />}
            title="My Requests"
            description="View and track your requests"
          />

          <QuickAction
            href="/dashboard/payments"
            icon={<Wallet size={22} />}
            title="Payments"
            description="View your payment history"
          />

          <QuickAction
            href="/dashboard/profile"
            icon={<UserRound size={22} />}
            title="My Profile"
            description="Manage your personal information"
          />
        </div>
      </section>

      {/* FOOTER NOTE */}
      <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-center dark:border-green-900 dark:bg-green-950/40">
        <p className="text-sm font-medium text-green-800 dark:text-green-200">
          <Leaf className="mr-1 inline-block" size={16} />
          Thank you for helping build a cleaner and greener tomorrow!
        </p>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full min-h-[150px] flex-col items-center justify-center text-center">
      <div className="mb-3 rounded-full bg-green-50 p-4 dark:bg-green-950/40">
        <Recycle className="text-green-500" size={28} />
      </div>

      <p className="max-w-xs text-sm text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-green-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-green-800"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 transition group-hover:bg-green-600 group-hover:text-white dark:bg-green-950/40 dark:text-green-400">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-bold text-slate-800 group-hover:text-green-700 dark:text-slate-100 dark:group-hover:text-green-300">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      <ArrowRight
        size={17}
        className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-green-600 dark:group-hover:text-green-400"
      />
    </Link>
  );
}
