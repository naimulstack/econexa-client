import { RoleGuard } from "@/components/auth/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function OperatorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["OPERATOR"]}>
      <DashboardShell role="OPERATOR">{children}</DashboardShell>
    </RoleGuard>
  );
}
