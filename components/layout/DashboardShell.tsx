"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ClipboardList,
  CreditCard,
  Home,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  Recycle,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";

import { BrandLogo } from "@/components/shared/BrandLogo";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { PageTransition } from "@/components/shared/PageTransition";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  CUSTOMER: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    {
      label: "Request Pickup",
      href: "/dashboard/request-pickup",
      icon: PlusCircle,
    },
    { label: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
    { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
    { label: "Profile", href: "/dashboard/profile", icon: User },
  ],
  OPERATOR: [
    { label: "Overview", href: "/operator/dashboard", icon: LayoutDashboard },
    {
      label: "Assigned Requests",
      href: "/operator/assigned-requests",
      icon: ClipboardList,
    },
    { label: "Collections", href: "/operator/collections", icon: Layers },
    { label: "Recycling Centers", href: "/operator/recycling-centers", icon: Recycle },
    { label: "History", href: "/operator/history", icon: Recycle },
    { label: "Profile", href: "/operator/profile", icon: User },
  ],
  ADMIN: [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Users & Roles", href: "/admin/users", icon: ShieldCheck },
    { label: "Categories", href: "/admin/categories", icon: Layers },
    { label: "Operators", href: "/admin/operators", icon: Users },
    { label: "Areas", href: "/admin/areas", icon: MapPin },
    {
      label: "Recycling Centers",
      href: "/admin/recycling-centers",
      icon: Building2,
    },
    { label: "Requests", href: "/admin/requests", icon: ClipboardList },
  ],
};

interface DashboardShellProps {
  role: UserRole;
  children: React.ReactNode;
}

export function DashboardShell({ role, children }: DashboardShellProps) {
  const pathname = usePathname();
  const { userProfile, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navItems = ROLE_NAV_ITEMS[role];

  const isActive = (href: string) => {
    if (
      href === "/dashboard" ||
      href === "/operator/dashboard" ||
      href === "/admin/dashboard"
    ) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900">
      <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4 dark:border-slate-800">
        <BrandLogo href="/" size="sm" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#DCFCE7] text-[#14532D] dark:bg-green-900/50 dark:text-green-200"
                  : "text-[#475569] hover:bg-[#F0FDF4] hover:text-[#14532D] dark:text-slate-300 dark:hover:bg-green-950/40 dark:hover:text-green-200",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-[#16A34A] dark:text-green-400" : "text-[#64748B] dark:text-slate-400",
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E2E8F0] p-3 dark:border-slate-700">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#14532D] dark:text-slate-300 dark:hover:bg-slate-950 dark:hover:text-green-200"
        >
          <Home className="h-4 w-4 text-[#64748B] dark:text-slate-400" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E2E8F0] lg:block dark:border-slate-700">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-black/40 animate-in fade-in duration-200" />
          <aside
            className="relative z-10 w-64 border-r border-[#E2E8F0] bg-white shadow-xl animate-in slide-in-from-left duration-200 dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9] lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Badge variant={role === "OPERATOR" ? "secondary" : "default"}>
              {role} PORTAL
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {/* Notification Bell */}
            <NotificationBell role={role} />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                }}
                className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm hover:bg-[#F8FAFC] dark:border-slate-700 dark:hover:bg-slate-950"
              >
                <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#DCFCE7] text-xs font-semibold text-[#14532D] dark:bg-green-900/50 dark:text-green-200">
                  {userProfile?.avatarUrl ? (
                    <img
                      src={userProfile.avatarUrl}
                      alt={userProfile.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userProfile?.name?.charAt(0).toUpperCase() ?? "U"
                  )}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="max-w-[140px] truncate text-xs font-medium text-[#1E293B] dark:text-slate-100">
                    {userProfile?.name ?? "Account"}
                  </p>
                  <p className="max-w-[140px] truncate text-[11px] text-[#64748B] dark:text-slate-400">
                    {userProfile?.email ?? ""}
                  </p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg animate-in fade-in zoom-in-95 duration-150 dark:border-slate-700 dark:bg-slate-900">
                  {role === "CUSTOMER" && (
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#475569] hover:bg-[#F0FDF4] dark:text-slate-300 dark:hover:bg-green-950/40"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      void logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
