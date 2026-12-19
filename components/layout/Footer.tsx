import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

export function Footer() {
  return (
    <footer className="bg-[#052E16] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <BrandLogo href="/" surface="dark" size="md" />
            <p className="mt-4 text-sm leading-relaxed text-emerald-100/80">
              Smart Waste Collection &amp; Recycling Platform helping households
              and businesses schedule pickups, sort recyclables, and reduce
              improper waste disposal.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {/* Latest X logo (not legacy Twitter bird) */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="EcoNexa on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-emerald-100 transition-colors hover:bg-[#16A34A] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-current"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="EcoNexa on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-xs font-semibold text-emerald-100 transition-colors hover:bg-[#16A34A] hover:text-white"
              >
                f
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="EcoNexa on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-xs font-semibold text-emerald-100 transition-colors hover:bg-[#16A34A] hover:text-white"
              >
                in
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#22C55E]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/80">
              <li>
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Waste Categories */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#22C55E]">
              Waste Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/80">
              <li>
                <Link href="/waste-categories" className="hover:text-white">
                  All Active Categories
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white">
                  Pickup &amp; Sorting Services
                </Link>
              </li>
              <li>
                <Link href="/dashboard/request-pickup" className="hover:text-white">
                  Request Waste Pickup
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#22C55E]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-emerald-100/80">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                <span>support@econexa.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-emerald-100/70 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} EcoNexa. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
