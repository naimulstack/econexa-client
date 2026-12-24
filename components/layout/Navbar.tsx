"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";

import { BrandLogo } from "@/components/shared/BrandLogo";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { getDashboardPath } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
];

export function Navbar() {
  const pathname = usePathname();
  const { userProfile, isAuthenticated, isLoading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dashboardHref = userProfile
    ? getDashboardPath(userProfile.role)
    : "/dashboard";
  const profileHref =
    userProfile?.role === "CUSTOMER" ? "/dashboard/profile" : dashboardHref;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <BrandLogo href="/" size="md" />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {PUBLIC_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#F0FDF4] text-[#16A34A] dark:bg-emerald-950/60 dark:text-[#22C55E]"
                    : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#14532D] dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth / Profile / Theme Actions */}
        <div className="hidden min-w-[260px] items-center justify-end gap-2.5 md:flex">
          <ThemeToggle />

          {isLoading ? (
            <div className="h-9 w-48 animate-pulse rounded-lg bg-[#E2E8F0] dark:bg-slate-800" />
          ) : isAuthenticated && userProfile ? (
            <>
              <NotificationBell role={userProfile.role} />
              <Link href={dashboardHref}>
                <Button
                  variant="outline"
                  className="border-[#16A34A]/30 text-[#14532D] hover:bg-[#F0FDF4] dark:border-emerald-800 dark:text-emerald-200 dark:hover:bg-emerald-950/50"
                >
                  <LayoutDashboard className="mr-1.5 h-4 w-4 text-[#16A34A] dark:text-green-400" />
                  Dashboard
                </Button>
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm font-medium text-[#1E293B] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {userProfile.avatarUrl ? (
                    <img
                      src={userProfile.avatarUrl}
                      alt={userProfile.name}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DCFCE7] text-xs font-semibold text-[#14532D] dark:bg-green-900/50 dark:text-green-200">
                      {userProfile.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="max-w-[120px] truncate">
                    {userProfile.name}
                  </span>
                  <ChevronDown className="h-4 w-4 text-[#64748B] dark:text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-52 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg animate-in fade-in zoom-in-95 duration-150 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="border-b border-[#E2E8F0] px-3 py-2 dark:border-slate-800">
                      <p className="truncate text-sm font-medium text-[#1E293B] dark:text-slate-100">
                        {userProfile.name}
                      </p>
                      <p className="truncate text-xs text-[#64748B] dark:text-slate-400">
                        {userProfile.role}
                      </p>
                    </div>
                    <Link
                      href={profileHref}
                      onClick={() => setDropdownOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#475569] hover:bg-[#F0FDF4] hover:text-[#14532D] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-green-200"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        void logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 dark:text-red-400"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button
                  variant="ghost"
                  className="text-[#1E293B] dark:text-slate-200"
                >
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-[#16A34A] text-white hover:bg-[#15803D]">
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated && userProfile && (
            <NotificationBell role={userProfile.role} />
          )}
          <ThemeToggle />
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 animate-in fade-in slide-in-from-top-2 duration-200 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <nav className="flex flex-col gap-1">
            {PUBLIC_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium",
                    active
                      ? "bg-[#F0FDF4] text-[#16A34A] dark:bg-emerald-950/60 dark:text-[#22C55E]"
                      : "text-[#475569] hover:bg-[#F8FAFC] dark:text-slate-300 dark:hover:bg-slate-900",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
            {isAuthenticated && userProfile ? (
              <div className="flex flex-col gap-2">
                <div className="mb-1 flex items-center gap-3 rounded-xl bg-[#F8FAFC] px-3 py-2.5 dark:bg-slate-900">
                  {userProfile.avatarUrl ? (
                    <img
                      src={userProfile.avatarUrl}
                      alt={userProfile.name}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-sm font-semibold text-[#14532D] dark:bg-green-900/50 dark:text-green-200">
                      {userProfile.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                      {userProfile.name}
                    </p>
                    <p className="truncate text-xs text-[#64748B] dark:text-slate-400">
                      {userProfile.role}
                    </p>
                  </div>
                </div>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                >
                  <Button className="w-full bg-[#16A34A] text-white hover:bg-[#15803D]">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard ({userProfile.role})
                  </Button>
                </Link>
                <Link href={profileHref} onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Profile
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setMobileOpen(false);
                    void logout();
                  }}
                  className="w-full text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full bg-[#16A34A] text-white hover:bg-[#15803D]">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
