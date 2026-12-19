"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function CustomerDashboardPage() {
  const { userProfile, logout } = useAuth();

  return (
    <main className="min-h-screen bg-[#F8FAFC] p-8">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <h1 className="text-xl font-semibold text-[#14532D]">
          Customer Dashboard
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Signed in as {userProfile?.name} ({userProfile?.email}) — Role:{" "}
          <span className="font-medium text-[#16A34A]">{userProfile?.role}</span>
        </p>
        <Button
          onClick={() => void logout()}
          variant="outline"
          className="mt-4 border-[#E2E8F0]"
        >
          Logout
        </Button>
      </div>
    </main>
  );
}
