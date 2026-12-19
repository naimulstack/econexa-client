import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  surface?: "auto" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-9 w-auto",
  md: "h-11 w-auto",
  lg: "h-14 w-auto",
};

export function BrandLogo({
  href = "/",
  surface = "auto",
  size = "md",
  className,
}: BrandLogoProps) {
  const logos =
    surface === "dark" ? (
      <Image
        src="/images/green.png"
        alt="EcoNexa – Turning Waste into a Better Tomorrow"
        width={180}
        height={60}
        priority
        className={cn("object-contain", SIZE_CLASSES[size], className)}
      />
    ) : (
      <>
        <Image
          src="/images/white.png"
          alt="EcoNexa – Turning Waste into a Better Tomorrow"
          width={180}
          height={60}
          priority
          className={cn(
            "block object-contain dark:hidden",
            SIZE_CLASSES[size],
            className,
          )}
        />
        <Image
          src="/images/green.png"
          alt="EcoNexa – Turning Waste into a Better Tomorrow"
          width={180}
          height={60}
          priority
          className={cn(
            "hidden object-contain dark:block",
            SIZE_CLASSES[size],
            className,
          )}
        />
      </>
    );

  if (!href) return logos;

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {logos}
    </Link>
  );
}
