import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import type { UserRole } from "./types";
import { emailOTPClient } from "better-auth/client/plugins";


const AUTH_BASE_URL =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    jwtClient(),
    emailOTPClient(),
  ],
});

export const { signIn, signUp, useSession } = authClient;

// The Better Auth token endpoint issues a 15-minute JWT, but every API call
// used to fetch a fresh one (dozens of roundtrips per page). Cache it here
// and only refetch shortly before it expires.
const TOKEN_REFRESH_MARGIN_MS = 30_000;
let tokenCache: { token: string; expiresAt: number } | null = null;

function readTokenExpiry(token: string): number | null {
  try {
    const raw = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!raw) return null;
    const base64 = raw.padEnd(Math.ceil(raw.length / 4) * 4, "=");
    const payload = JSON.parse(atob(base64)) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export async function signOut() {
  tokenCache = null;
  return authClient.signOut();
}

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
  if (
    tokenCache &&
    tokenCache.expiresAt - TOKEN_REFRESH_MARGIN_MS > Date.now()
  ) {
    return tokenCache.token;
  }

  try {
    const { data, error } = await authClient.token();
    if (error || !data?.token) {
      return null;
    }
    tokenCache = {
      token: data.token,
      expiresAt: readTokenExpiry(data.token) ?? Date.now() + 60_000,
    };
    return tokenCache.token;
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
