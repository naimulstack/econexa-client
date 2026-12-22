import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import type { UserRole } from "./types";

const AUTH_BASE_URL =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/**
 * Start Google OAuth via the Better Auth server (NEXT_PUBLIC_BETTER_AUTH_URL).
 * The server must have GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET configured
 * (see econexa-server/.env) with redirect URI:
 *   {BETTER_AUTH_URL}/api/auth/callback/google
 * On success the Better Auth client auto-redirects the browser to Google;
 * callers only need to handle the returned `error`.
 */
export async function signInWithGoogle() {
  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ??
    (typeof window !== "undefined" ? window.location.origin : "")
  ).replace(/\/$/, "");
  return authClient.signIn.social({
    provider: "google",
    callbackURL: appUrl ? `${appUrl}/dashboard` : "/dashboard",
  });
}

export async function getAuthToken(): Promise<string | null> {
  try {
    const { data, error } = await authClient.token();
    if (error || !data?.token) {
      return null;
    }
    return data.token;
  } catch {
    return null;
  }
}

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "OPERATOR":
      return "/operator/dashboard";
    case "CUSTOMER":
    default:
      return "/dashboard";
  }
}
