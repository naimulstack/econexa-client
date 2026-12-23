import { PageTransition } from "@/components/shared/PageTransition";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default function PaymentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageTransition>
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      {children}
    </PageTransition>
  );
}
