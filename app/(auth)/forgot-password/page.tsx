
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Step = "email" | "otp" | "password";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const clearMessages = () => {
    setErrorMessage("");
    setSuccessMessage("");
  };

  // Step 1: Send OTP
  const handleSendOTP = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearMessages();

    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.emailOtp.requestPasswordReset({
        email: email.trim(),
      });

      if (error) {
        throw new Error(error.message || "Failed to send OTP.");
      }

      setStep("otp");
      setSuccessMessage("A verification code has been sent to your email.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearMessages();

    if (!/^\d{6}$/.test(otp)) {
      setErrorMessage("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.emailOtp.checkVerificationOtp({
        email: email.trim(),
        type: "forget-password",
        otp,
      });

      if (error) {
        throw new Error(error.message || "Invalid verification code.");
      }

      setStep("password");
      setSuccessMessage("Email verified successfully. Set your new password.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "OTP verification failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();
    clearMessages();

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.emailOtp.resetPassword({
        email: email.trim(),
        otp,
        password,
      });

      if (error) {
        throw new Error(error.message || "Failed to reset password.");
      }

      setSuccessMessage("Your password has been reset successfully.");

      setTimeout(() => {
        router.push("/login?reset=success");
      }, 1200);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Password reset failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const stepNumber =
    step === "email" ? 1 : step === "otp" ? 2 : 3;

  const steps = [
    { number: 1, label: "Email" },
    { number: 2, label: "Verify" },
    { number: 3, label: "Password" },
  ];

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F0FDF4] px-4 py-12 text-slate-800 transition-colors dark:bg-[#07130D] dark:text-white">
      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-green-300/20 blur-3xl dark:bg-green-500/10" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-300/20 blur-3xl dark:bg-emerald-500/10" />

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A] text-white shadow-lg shadow-green-600/20">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-7 w-7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 4C12 4 5 7 5 14a6 6 0 0 0 6 6c7 0 9-8 9-16Z" />
              <path d="M4 21c3-5 7-8 12-11" />
            </svg>
          </div>

          <span className="text-2xl font-bold tracking-tight">
            Eco<span className="text-[#16A34A]">Nexa</span>
          </span>
        </Link>

        {/* Main Card */}
        <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8 dark:border-white/10 dark:bg-[#102219] dark:shadow-black/20">
          {/* Icon */}
          <div className="mb-5 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-[#16A34A] dark:bg-green-500/10 dark:text-green-400">
              {step === "email" && <Mail size={30} />}
              {step === "otp" && <ShieldCheck size={30} />}
              {step === "password" && <LockKeyhole size={30} />}
            </div>
          </div>

          {/* Heading */}
          <div className="mb-7 text-center">
            <div className="mb-2 flex items-center justify-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#16A34A]">
              <Sparkles size={13} />
              Account Recovery
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl">
              {step === "email" && "Forgot Password?"}
              {step === "otp" && "Verify Your Email"}
              {step === "password" && "Create New Password"}
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              {step === "email" &&
                "Don't worry! Enter your registered email and we'll send you a verification code."}

              {step === "otp" &&
                "Enter the 6-digit verification code sent to your email address."}

              {step === "password" &&
                "Your email is verified. Choose a strong new password for your account."}
            </p>
          </div>

          {/* Step Indicator */}
          <div className="mb-8 flex items-center justify-between">
            {steps.map((item, index) => (
              <div
                key={item.number}
                className="flex flex-1 items-center"
              >
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-all ${
                      stepNumber >= item.number
                        ? "bg-[#16A34A] text-white"
                        : "bg-slate-100 text-slate-400 dark:bg-white/10 dark:text-slate-500"
                    }`}
                  >
                    {stepNumber > item.number ? (
                      <CheckCircle2 size={19} />
                    ) : (
                      item.number
                    )}
                  </div>

                  <span
                    className={`text-xs font-medium ${
                      stepNumber >= item.number
                        ? "text-[#16A34A]"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>

                {index !== steps.length - 1 && (
                  <div
                    className={`mx-2 mb-5 h-0.5 flex-1 rounded-full ${
                      stepNumber > item.number
                        ? "bg-[#16A34A]"
                        : "bg-slate-200 dark:bg-white/10"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Messages */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400"
            >
              {successMessage}
            </div>
          )}

          {/* STEP 1: EMAIL */}
          {step === "email" && (
            <form onSubmit={handleSendOTP} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[#16A34A] focus:ring-2 focus:ring-green-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 font-semibold text-white shadow-lg shadow-green-600/20 transition hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  <>
                    Send Verification Code
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: OTP */}
          {step === "otp" && (
            <form onSubmit={handleVerifyOTP} className="space-y-5">
              <div>
                <label
                  htmlFor="otp"
                  className="mb-2 block text-sm font-semibold"
                >
                  Verification Code
                </label>

                <div className="relative">
                  <KeyRound
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter 6-digit OTP"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-center text-lg font-bold tracking-[0.4em] outline-none transition focus:border-[#16A34A] focus:ring-2 focus:ring-green-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Code sent to <strong>{email}</strong>
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 font-semibold text-white shadow-lg shadow-green-600/20 transition hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify OTP
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setOtp("");
                  setStep("email");
                }}
                className="flex w-full items-center justify-center gap-2 py-2 text-sm font-medium text-slate-500 transition hover:text-[#16A34A] dark:text-slate-400"
              >
                <ArrowLeft size={16} />
                Change email address
              </button>
            </form>
          )}

          {/* STEP 3: NEW PASSWORD */}
          {step === "password" && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold"
                >
                  New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[#16A34A] focus:ring-2 focus:ring-green-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Password must contain at least 8 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold"
                >
                  Confirm New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[#16A34A] focus:ring-2 focus:ring-green-500/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 font-semibold text-white shadow-lg shadow-green-600/20 transition hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Resetting Password...
                  </>
                ) : (
                  <>
                    Reset Password
                    <CheckCircle2 size={19} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Back to login */}
          <div className="mt-7 border-t border-slate-100 pt-6 text-center dark:border-white/10">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-[#16A34A] dark:text-slate-300"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-500">
          © {new Date().getFullYear()} EcoNexa. Making the planet greener.
        </p>
      </div>
    </main>
  );
}
