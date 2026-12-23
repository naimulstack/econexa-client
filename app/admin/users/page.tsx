"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { TableSkeleton } from "@/components/shared/PageLoader";
import { useAuth } from "@/hooks/useAuth";
import {
  getAllUsers,
  updateUserRole,
  type AdminUserItem,
} from "@/lib/api/admin-users";
import type { ApiMeta, UserRole } from "@/lib/types";

const ROLE_OPTIONS: UserRole[] = ["CUSTOMER", "OPERATOR", "ADMIN"];

const ROLE_BADGE_VARIANT = {
  ADMIN: "purple",
  OPERATOR: "secondary",
  CUSTOMER: "default",
} as const;

export default function AdminUsersPage() {
  const { userProfile: currentAdmin } = useAuth();
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [meta, setMeta] = useState<ApiMeta | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [pendingChange, setPendingChange] = useState<{
    user: AdminUserItem;
    newRole: UserRole;
  } | null>(null);
  const [updating, setUpdating] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAllUsers({
        search: search.trim() || undefined,
        role: roleFilter,
        page,
        limit: 12,
      });
      setUsers(res.users);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, search]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      getAllUsers({
        search: search.trim() || undefined,
        role: roleFilter,
        page,
        limit: 12,
      })
        .then((res) => {
          if (active) {
            setUsers(res.users);
            setMeta(res.meta);
            setError(null);
          }
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error ? err.message : "Failed to load users",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [page, roleFilter, search]);

  const handleConfirmRoleChange = async () => {
    if (!pendingChange) return;
    setUpdating(true);
    setFeedback(null);
    setError(null);
    try {
      const updated = await updateUserRole(
        pendingChange.user._id,
        pendingChange.newRole,
      );
      setUsers((prev) =>
        prev.map((u) => (u._id === updated._id ? { ...u, role: updated.role } : u)),
      );
      setFeedback(
        `Updated ${updated.name}'s role to ${updated.role}.`,
      );
      toast.success(`Updated ${updated.name}'s role to ${updated.role}.`);
      setPendingChange(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update user role";
      setError(message);
      toast.error(message);
      setPendingChange(null);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A] dark:bg-green-900/50 dark:text-green-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#14532D] dark:text-green-200">
              User &amp; Role Management
            </h1>
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              Promote or update user roles across Customer, Operator, and Admin.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={() => void fetchUsers()}
          className="self-start sm:self-auto"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </motion.div>

      {/* Success Toast Banner */}
      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#F0FDF4] px-4 py-3 text-sm font-medium text-[#166534] dark:border-emerald-800 dark:bg-green-950/40 dark:text-green-300">
          <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-green-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Search & Filter */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">All Registered Users</CardTitle>
          <CardDescription>
            Admins cannot change their own role to prevent accidental lockout.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] dark:text-slate-400" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
            <div className="w-full sm:w-48">
              <Select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ALL">All Roles</option>
                <option value="CUSTOMER">Customer</option>
                <option value="OPERATOR">Operator</option>
                <option value="ADMIN">Admin</option>
              </Select>
            </div>
          </div>

          {loading && <TableSkeleton rows={6} />}

          {!loading && error && (
            <ErrorState message={error} onRetry={() => void fetchUsers()} />
          )}

          {!loading && !error && users.length === 0 && (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No users found"
              description="Try adjusting your search keyword or role filter."
            />
          )}

          {!loading && !error && users.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs uppercase tracking-wider text-[#64748B] dark:border-slate-700 dark:text-slate-400">
                    <th className="py-3 pr-4 font-medium">User</th>
                    <th className="py-3 pr-4 font-medium">Phone</th>
                    <th className="py-3 pr-4 font-medium">Current Role</th>
                    <th className="py-3 pr-4 font-medium">Joined</th>
                    <th className="py-3 font-medium">Change Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-700">
                  {users.map((user) => {
                    const isSelf = currentAdmin?._id === user._id;
                    return (
                      <tr
                        key={user._id}
                        className="transition-colors hover:bg-[#F0FDF4]/50 dark:hover:bg-green-950/40"
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-xs font-semibold text-[#14532D] dark:bg-green-900/50 dark:text-green-200">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#1E293B] dark:text-slate-100">
                                {user.name}
                                {isSelf && (
                                  <span className="ml-2 text-xs text-[#16A34A] dark:text-green-400">
                                    (You)
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-[#64748B] dark:text-slate-400">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 text-[#475569] dark:text-slate-300">
                          {user.phone || "—"}
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge variant={ROLE_BADGE_VARIANT[user.role]}>
                            {user.role}
                          </Badge>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#64748B] dark:text-slate-400">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5">
                          <Select
                            value={user.role}
                            disabled={isSelf}
                            onChange={(e) => {
                              const newRole = e.target.value as UserRole;
                              if (newRole !== user.role) {
                                setPendingChange({ user, newRole });
                              }
                            }}
                            className="h-9 w-36 text-xs"
                          >
                            {ROLE_OPTIONS.map((roleOpt) => (
                              <option key={roleOpt} value={roleOpt}>
                                {roleOpt}
                              </option>
                            ))}
                          </Select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-sm text-[#475569] dark:border-slate-700 dark:text-slate-300">
              <span>
                Page {meta.page} of {meta.totalPages} ({meta.total} users)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Role Change Confirmation Modal */}
      <ConfirmModal
        open={Boolean(pendingChange)}
        onClose={() => setPendingChange(null)}
        onConfirm={() => void handleConfirmRoleChange()}
        title="Confirm Role Change"
        description={
          pendingChange
            ? `Change ${pendingChange.user.name} (${pendingChange.user.email}) from ${pendingChange.user.role} to ${pendingChange.newRole}?`
            : ""
        }
        confirmLabel="Update Role"
        isLoading={updating}
        destructive={false}
      />
    </div>
  );
}
