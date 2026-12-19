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
