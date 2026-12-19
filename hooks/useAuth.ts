"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { authClient, getAuthToken } from "@/lib/auth-client";
import type { UserRole } from "@/lib/types";

export interface UserProfileData {
  _id: string;
  authUserId: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  address?: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  division?: string;
  district?: string;
  city?: string;
  streetAddress?: string;
  postalCode?: string;
  about?: string;
  isActive: boolean;
}

export const PROFILE_UPDATED_EVENT = "econexa:profile-updated";

export function notifyProfileUpdated() {
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
}

export function useAuth() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [resolvedUserId, setResolvedUserId] = useState<string | null>(null);

  const sessionUserId = session?.user?.id ?? null;

  const fetchProfile = useCallback(async (userId: string | null) => {
    if (!userId) {
      setUserProfile(null);
      setToken(null);
      setResolvedUserId(null);
      return;
    }

    try {
      const jwtToken = await getAuthToken();
      if (!jwtToken) {
        setUserProfile(null);
        setToken(null);
        return;
      }

      const res = await apiClient<UserProfileData>("/users/me", {
        token: jwtToken,
      });
      setToken(jwtToken);
      setUserProfile(res.data);
    } catch {
      setUserProfile(null);
      setToken(null);
    } finally {
      setResolvedUserId(userId);
    }
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      if (!sessionUserId) {
        await Promise.resolve();
        if (active) {
          setUserProfile(null);
          setToken(null);
          setResolvedUserId(null);
        }
        return;
      }

      try {
        const jwtToken = await getAuthToken();
        if (!jwtToken) {
          if (active) {
            setUserProfile(null);
            setToken(null);
            setResolvedUserId(sessionUserId);
          }
          return;
        }

        const res = await apiClient<UserProfileData>("/users/me", {
          token: jwtToken,
        });
        if (active) {
          setToken(jwtToken);
          setUserProfile(res.data);
          setResolvedUserId(sessionUserId);
        }
      } catch {
        if (active) {
          setUserProfile(null);
          setToken(null);
          setResolvedUserId(sessionUserId);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [sessionUserId]);

  useEffect(() => {
    const handleProfileUpdated = () => {
      void fetchProfile(sessionUserId);
    };

    window.addEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);

    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
    };
  }, [fetchProfile, sessionUserId]);

  const logout = useCallback(async () => {
    await authClient.signOut();
    setUserProfile(null);
    setToken(null);
    setResolvedUserId(null);
    router.push("/login");
  }, [router]);

  const profileLoading = Boolean(sessionUserId && resolvedUserId !== sessionUserId);

  return {
    session,
    userProfile,
    token,
    isLoading: sessionLoading || profileLoading,
    isAuthenticated: Boolean(session?.user && userProfile),
    refreshProfile: () => fetchProfile(sessionUserId),
    logout,
  };
}
