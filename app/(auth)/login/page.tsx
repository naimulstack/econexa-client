"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/apiClient";
import {
  authClient,
  getAuthToken,
  getDashboardPath,
  signInWithGoogle,
} from "@/lib/auth-client";
import { GoogleIcon } from "@/components/shared/GoogleIcon";
import type { UserProfileData } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (!session?.user) return;
    let active = true;

    (async () => {
      const token = await getAuthToken();
      if (!token || !active) return;
      try {
        const res = await apiClient<UserProfileData>("/users/me", { token });
        if (active) {
          router.replace(getDashboardPath(res.data.role));
        }
      } catch {
        // Stay on login if profile fetch fails
      }
    })();

    return () => {
      active = false;
    };
  }, [router, session?.user]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      const msg = error.message ?? "Invalid email or password";
      setServerError(msg);
      toast.error(msg);
      return;
    }

    const token = await getAuthToken();
    if (!token) {
      const msg = "Session established, but failed to obtain JWT token";
      setServerError(msg);
      toast.error(msg);
      return;
    }

    try {
      const res = await apiClient<UserProfileData>("/users/me", { token });
      toast.success(`Welcome back, ${res.data.name}!`);
      router.push(getDashboardPath(res.data.role));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to load user profile";
      setServerError(msg);
      toast.error(msg);
    }
  };

  const handleGoogleLogin = async () => {
    setServerError(null);
    setGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        const msg = error.message ?? "Google sign-in is currently unavailable";
        setServerError(msg);
        toast.error(msg);
        setGoogleLoading(false);
      }
      // On success the Better Auth client redirects the browser to Google.
    } catch {
      const msg = "Google sign-in is currently unavailable";
      setServerError(msg);
      toast.error(msg);
      setGoogleLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <BrandLogo href="/" size="lg" />
          <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
            Sign in to EcoNexa
          </h1>
        </div>

        {serverError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none placeholder:text-slate-400 focus:border-[#16A34A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none placeholder:text-slate-400 focus:border-[#16A34A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#16A34A] transition-colors hover:text-[#15803D] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#16A34A] text-white hover:bg-[#15803D]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2E8F0] dark:bg-slate-800" />
          <span className="text-xs text-[#64748B] dark:text-slate-400">OR</span>
          <div className="h-px flex-1 bg-[#E2E8F0] dark:bg-slate-800" />
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={googleLoading}
          onClick={() => void handleGoogleLogin()}
          className="w-full border-[#E2E8F0] text-[#1E293B] hover:bg-[#F0FDF4] dark:border-slate-700 dark:text-slate-100 dark:hover:bg-green-950/40"
        >
          {googleLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Redirecting to Google...
            </>
          ) : (
            <>
              <GoogleIcon className="mr-2" />
              Continue with Google
            </>
          )}
        </Button>

        <p className="mt-6 text-center text-sm text-[#475569] dark:text-slate-300">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-[#16A34A] hover:underline dark:text-green-400"
          >
            Register as Customer
          </Link>
        </p>
      </div>
    </main>
  );
}
