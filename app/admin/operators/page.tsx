"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  Phone,
  Power,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/PageLoader";
import {
  createOperator,
  deleteOperator,
  getAdminOperators,
  updateOperator,
  type CreateOperatorPayload,
  type Operator,
  type OperatorStats,
} from "@/lib/api/admin-operator";
import { getActiveAreas, type Area } from "@/lib/api/admin-area";

const initialForm: CreateOperatorPayload = {
  name: "",
  email: "",
  phone: "",
  password: "",
};

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [stats, setStats] = useState<OperatorStats>({
    totalOperators: 0,
    totalActiveOperators: 0,
    totalInactiveOperators: 0,
  });
  const [listLoading, setListLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [form, setForm] = useState<CreateOperatorPayload>(initialForm);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createdOperator, setCreatedOperator] = useState<Operator | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Operator | null>(null);
  const [areas, setAreas] = useState<Area[]>([]);

  useEffect(() => {
    let active = true;
    getActiveAreas()
      .then((items) => {
        if (active) setAreas(items);
      })
      .catch((err: unknown) => {
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to load active areas.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const loadOperators = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await getAdminOperators({
        search: search.trim() || undefined,
        isActive: statusFilter || undefined,
        limit: 50,
      });
      setOperators(res.items);
      setStats(res.stats);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load operators.",
      );
    } finally {
      setListLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      getAdminOperators({
        search: search.trim() || undefined,
        isActive: statusFilter || undefined,
        limit: 50,
      })
        .then((res) => {
          if (active) {
            setOperators(res.items);
            setStats(res.stats);
          }
        })
        .catch((err: unknown) => {
          if (active) {
            setError(
              err instanceof Error ? err.message : "Failed to load operators.",
            );
          }
        })
        .finally(() => {
          if (active) setListLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, statusFilter]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setCreating(true);

      const operator = await createOperator({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
        ...(form.assignedAreaId
          ? { assignedAreaId: form.assignedAreaId }
          : {}),
      });

      setCreatedOperator(operator);
      setSuccess("Operator account created successfully.");
      toast.success("Operator account created successfully.");
      setForm(initialForm);
      setConfirmPassword("");
      await loadOperators();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to create operator account.";
      setError(message);
      toast.error(message);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (operator: Operator) => {
    setActionId(operator._id);
    setError("");
    setSuccess("");
    try {
      const updated = await updateOperator(operator._id, {
        isActive: !operator.isActive,
      });
      const message = `${updated.name} is now ${updated.isActive ? "Active" : "Inactive"}.`;
      setSuccess(message);
      toast.success(message);
      await loadOperators();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update operator.";
      setError(message);
      toast.error(message);
    } finally {
      setActionId(null);
    }
  };

  const handleAreaChange = async (operator: Operator, areaId: string) => {
    setActionId(operator._id);
    setError("");
    setSuccess("");
    try {
      const updated = await updateOperator(operator._id, {
        assignedAreaId: areaId || null,
      });
      const areaLabel = updated.assignedAreaId?.name ?? "Unassigned";
      const message = `${updated.name} assigned area updated to ${areaLabel}.`;
      setSuccess(message);
      toast.success(message);
      await loadOperators();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update assigned area.";
      setError(message);
      toast.error(message);
      await loadOperators();
    } finally {
      setActionId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionId(deleteTarget._id);
    setError("");
    setSuccess("");
    try {
      const res = await deleteOperator(deleteTarget._id);
      const message = res.message || "Operator updated.";
      setSuccess(message);
      toast.success(message);
      setDeleteTarget(null);
      await loadOperators();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete operator.";
      setError(message);
      toast.error(message);
      setDeleteTarget(null);
    } finally {
      setActionId(null);
    }
  };

  const copyEmail = async () => {
    if (!createdOperator?.email) return;
    await navigator.clipboard.writeText(createdOperator.email);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-[#16A34A] dark:text-green-400">
            Admin Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#14532D] sm:text-3xl dark:text-green-200">
            Operator Management
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#64748B] dark:text-slate-400">
            View active operators, assign service areas, create new operator
            accounts, monitor pending workload, and manage account status.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadOperators()}
          className="self-start sm:self-auto"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Live Stats Cards (including Total Active Operators) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                Total Operators
              </p>
              <p className="mt-2 text-3xl font-bold text-[#14532D] dark:text-green-200">
                {stats.totalOperators}
              </p>
            </div>
            <div className="rounded-xl bg-[#DBEAFE] p-3 text-[#2563EB] dark:text-blue-400 dark:bg-blue-900/40">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-[#F0FDF4] p-5 shadow-xs dark:border-emerald-800 dark:bg-green-950/40">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#166534] dark:text-green-300">
                Total Active Operators
              </p>
              <p className="mt-2 text-3xl font-bold text-[#16A34A] dark:text-green-400">
                {stats.totalActiveOperators}
              </p>
            </div>
            <div className="rounded-xl bg-[#DCFCE7] p-3 text-[#16A34A] dark:bg-green-900/50 dark:text-green-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#64748B] dark:text-slate-400">
                Inactive Operators
              </p>
              <p className="mt-2 text-3xl font-bold text-[#475569] dark:text-slate-300">
                {stats.totalInactiveOperators}
              </p>
            </div>
            <div className="rounded-xl bg-amber-100 p-3 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
              <XCircle className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Success Banner */}
      {success && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950/40">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 shrink-0 text-green-600 dark:text-green-400" size={20} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">{success}</p>
              {createdOperator && (
                <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm dark:border-green-800 dark:bg-slate-900">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {createdOperator.name}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">{createdOperator.email}</span>
                  <button
                    type="button"
                    onClick={() => void copyEmail()}
                    title="Copy email"
                    className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSuccess("");
                setCreatedOperator(null);
              }}
              className="text-green-700 dark:text-green-300"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          <XCircle className="mt-0.5 shrink-0" size={18} />
          <p className="flex-1">{error}</p>
          <button type="button" onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Operators List Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] p-5 sm:flex-row sm:items-center dark:border-slate-700">
          <div>
            <h2 className="text-base font-semibold text-[#14532D] dark:text-green-200">
              All Operators
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
              {stats.totalActiveOperators} active out of {stats.totalOperators}{" "}
              total operators
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search operator..."
                className="h-9 w-full pl-9 sm:w-56"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 w-full sm:w-36"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </div>
        </div>

        <div className="p-5">
          {listLoading ? (
            <TableSkeleton rows={4} />
          ) : operators.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No operators found"
              description="Create your first operator account using the form below."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs uppercase tracking-wider text-[#64748B] dark:border-slate-700 dark:text-slate-400">
                    <th className="py-3 pr-4 font-medium">Operator</th>
                    <th className="py-3 pr-4 font-medium">Phone</th>
                    <th className="py-3 pr-4 font-medium">Assigned Area</th>
                    <th className="py-3 pr-4 font-medium">Pending Workload</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-700">
                  {operators.map((op) => (
                    <tr
                      key={op._id}
                      className="transition-colors hover:bg-[#F0FDF4]/50 dark:hover:bg-green-950/40"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-xs font-semibold text-[#14532D] dark:bg-green-900/50 dark:text-green-200">
                            {op.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-[#1E293B] dark:text-slate-100">
                              {op.name}
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-slate-400">{op.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-[#475569] dark:text-slate-300">
                        {op.phone || "—"}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Select
                          value={op.assignedAreaId?._id ?? ""}
                          onChange={(e) =>
                            void handleAreaChange(op, e.target.value)
                          }
                          disabled={actionId === op._id}
                          aria-label={`Assigned area for ${op.name}`}
                          className="h-9 min-w-[170px] text-xs"
                        >
                          <option value="">Unassigned</option>
                          {op.assignedAreaId &&
                            !areas.some(
                              (area) => area._id === op.assignedAreaId?._id,
                            ) && (
                              <option value={op.assignedAreaId._id}>
                                {op.assignedAreaId.name} (inactive)
                              </option>
                            )}
                          {areas.map((area) => (
                            <option key={area._id} value={area._id}>
                              {area.name} — {area.city}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="inline-flex min-w-9 justify-center rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#14532D] dark:bg-green-900/50 dark:text-green-200">
                          {op.pendingWorkload ?? op.assignedRequestCount ?? 0}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge variant={op.isActive ? "default" : "warning"}>
                          {op.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={actionId === op._id}
                            onClick={() => void handleToggleActive(op)}
                            title={
                              op.isActive
                                ? "Deactivate operator"
                                : "Activate operator"
                            }
                            className="rounded-lg border border-[#E2E8F0] p-2 text-[#475569] hover:border-green-200 hover:bg-green-50 hover:text-green-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-green-800 dark:hover:bg-green-950/40 dark:hover:text-green-300"
                          >
                            <Power size={15} />
                          </button>
                          <button
                            type="button"
                            disabled={actionId === op._id}
                            onClick={() => setDeleteTarget(op)}
                            title="Delete or deactivate operator"
                            className="rounded-lg border border-[#E2E8F0] p-2 text-[#475569] hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-800 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create New Operator Form */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900">
          <div className="border-b border-[#E2E8F0] px-6 py-5 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#DCFCE7] p-2.5 text-[#16A34A] dark:bg-green-900/50 dark:text-green-400">
                <UserPlus size={20} />
              </div>
              <div>
                <h2 className="font-bold text-[#14532D] dark:text-green-200">
                  Create New Operator
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  Add a new operator account with temporary credentials.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            <FormField label="Full Name">
              <div className="relative">
                <Users
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter operator full name"
                  className="pl-10"
                />
              </div>
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Email Address">
                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="operator@example.com"
                    className="pl-10"
                  />
                </div>
              </FormField>

              <FormField label="Phone Number">
                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    required
                    minLength={6}
                    maxLength={20}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+8801XXXXXXXXX"
                    className="pl-10"
                  />
                </div>
              </FormField>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Temporary Password">
                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    required
                    minLength={8}
                    maxLength={100}
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    placeholder="Minimum 8 characters"
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </FormField>

              <FormField label="Confirm Password">
                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    required
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </FormField>
            </div>

            <FormField label="Assigned Area">
              <Select
                value={form.assignedAreaId ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    assignedAreaId: e.target.value || undefined,
                  })
                }
              >
                <option value="">Select active area</option>
                {areas.map((area) => (
                  <option key={area._id} value={area._id}>
                    {area.name} — {area.city}
                  </option>
                ))}
              </Select>
              <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400">
                Required for automatic pickup-request assignment in this area.
              </p>
            </FormField>

            <div className="flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:justify-end dark:border-slate-700">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setForm(initialForm);
                  setConfirmPassword("");
                  setError("");
                }}
              >
                Reset Form
              </Button>
              <Button
                type="submit"
                disabled={creating}
                className="bg-[#16A34A] text-white hover:bg-[#15803D]"
              >
                {creating ? (
                  <>
                    <Loader2 size={16} className="mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <UserPlus size={16} className="mr-2" />
                    Create Operator
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-[#14532D] p-5 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <ShieldCheck size={22} />
            </div>
            <h3 className="mt-4 text-base font-bold">
              Operator Responsibilities
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-emerald-50/90">
              <li className="flex gap-2">
                <CheckCircle2 size={16} className="shrink-0 text-[#4ADE80]" />
                Collect waste from assigned customers.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={16} className="shrink-0 text-[#4ADE80]" />
                Confirm pickup schedules.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={16} className="shrink-0 text-[#4ADE80]" />
                Record actual waste weight &amp; proof.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={16} className="shrink-0 text-[#4ADE80]" />
                Log recycling &amp; sorting outcomes.
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Remove Operator"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.name}"? If this operator has existing collection records, they will be deactivated instead.`
            : ""
        }
        confirmLabel="Confirm"
        isLoading={Boolean(deleteTarget && actionId === deleteTarget._id)}
      />
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
        {label}
      </label>
      {children}
    </div>
  );
}
