"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/lib/types";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const router = useRouter();
  const { userProfile, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !userProfile) {
      router.replace("/login");
      return;
    }

    if (!allowedRoles.includes(userProfile.role)) {
      router.replace("/forbidden");
    }
  }, [allowedRoles, isAuthenticated, isLoading, router, userProfile]);

  if (isLoading || !isAuthenticated || !userProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-slate-950">
        <div className="flex items-center gap-2 text-sm text-[#475569] dark:text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-[#16A34A] dark:text-green-400" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(userProfile.role)) {
    return null;
  }

  return <>{children}</>;
}
