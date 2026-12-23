
"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, User } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageLoader } from "@/components/shared/PageLoader";
import { useAuth } from "@/hooks/useAuth";
import { apiClient } from "@/lib/apiClient";
import { getAuthToken } from "@/lib/auth-client";

export default function OperatorProfilePage() {
  const { userProfile, isLoading, refreshProfile } = useAuth();
  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const displayName = name ?? userProfile?.name ?? "";
  const displayPhone = phone ?? userProfile?.phone ?? "";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Please sign in again.");
      await apiClient("/users/me", {
        method: "PATCH",
        token,
        body: { name: displayName.trim(), phone: displayPhone.trim() },
      });
      await refreshProfile();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile",
      );
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !userProfile) {
    return <PageLoader label="Loading operator profile..." />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#14532D] dark:text-green-200">
            Operator Profile
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Manage your operator account information.
          </p>
        </div>
        <Badge variant="secondary">{userProfile.role}</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-5 w-5 text-[#16A34A] dark:text-green-400" />
            Account Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
                Full Name
              </label>
              <Input
                required
                minLength={2}
                value={displayName}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
                Email Address
              </label>
              <Input value={userProfile.email} disabled className="bg-slate-50 dark:bg-slate-900" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-slate-100">
                Phone Number
              </label>
              <Input
                value={displayPhone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801XXXXXXXXX"
              />
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="bg-[#16A34A] text-white hover:bg-[#15803D]"
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
