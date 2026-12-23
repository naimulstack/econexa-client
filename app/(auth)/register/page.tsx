"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

import { Button } from "@/components/ui/button";
import { authClient, signInWithGoogle } from "@/lib/auth-client";
import { GoogleIcon } from "@/components/shared/GoogleIcon";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters"),
    email: z.string().trim().email("Please enter a valid email address"),
    phone: z.string().trim().min(6, "Please enter a valid phone number"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignUp = async () => {
    setServerError(null);
    setGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        const msg = error.message ?? "Google sign-up is currently unavailable";
        setServerError(msg);
        toast.error(msg);
        setGoogleLoading(false);
      }
      // On success the Better Auth client redirects the browser to Google.
    } catch {
      const msg = "Google sign-up is currently unavailable";
      setServerError(msg);
      toast.error(msg);
      setGoogleLoading(false);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      phone: values.phone,
    } as Parameters<typeof authClient.signUp.email>[0] & { phone: string });

    if (error) {
      const msg = error.message ?? "Registration failed";
      setServerError(msg);
      toast.error(msg);
      return;
    }

    toast.success("Account created successfully! Welcome to EcoNexa.");
    router.push("/dashboard");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <BrandLogo href="/" size="lg" />
          <h1 className="text-xl font-semibold text-[#14532D] dark:text-green-200">
            Create Customer Account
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
              Full Name
            </label>
            <input
              type="text"
              placeholder="Jane Doe"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none placeholder:text-slate-400 focus:border-[#16A34A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name.message}</p>
            )}
          </div>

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
              Phone Number
            </label>
            <input
              type="tel"
              placeholder="+880 1700-000000"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none placeholder:text-slate-400 focus:border-[#16A34A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              {...register("phone")}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
              Password
            </label>
            <input
              type="password"
              placeholder="Minimum 8 characters"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none placeholder:text-slate-400 focus:border-[#16A34A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
              Confirm Password
            </label>
            <input
              type="password"
              placeholder="Re-enter password"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none placeholder:text-slate-400 focus:border-[#16A34A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#16A34A] text-white hover:bg-[#15803D]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create Account"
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
          onClick={() => void handleGoogleSignUp()}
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
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[#16A34A] hover:underline dark:text-green-400"
          >
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
