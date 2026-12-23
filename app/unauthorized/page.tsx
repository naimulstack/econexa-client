import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 dark:bg-slate-950">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300 dark:border-slate-700 dark:bg-slate-900">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
          401 – Unauthorized
        </h1>
        <p className="mt-2 text-sm text-[#475569] dark:text-slate-300">
          Please sign in to access this page.
        </p>
        <Link href="/login" className="mt-6 inline-block">
          <Button className="bg-[#16A34A] text-white hover:bg-[#15803D]">
            Go to Login
          </Button>
        </Link>
      </div>
    </main>
  );
}
