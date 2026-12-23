
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Recycle, Leaf } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative isolate min-h-[620px] overflow-hidden bg-[#052E16]">
      {/* Background Image */}
      <Image
        src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b"
        alt="Waste collection and recycling"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      {/* Dark Green Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#052E16]/95 via-[#052E16]/75 to-[#052E16]/30" />

      {/* Hero Content */}
      <div className="relative z-10 mx-auto flex min-h-[620px] max-w-7xl items-center px-5 py-20 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl"
        >
          {/* Badge */}
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-green-300/30 bg-green-400/10 px-4 py-2 text-sm font-medium text-green-300 backdrop-blur-md">
            <Recycle size={17} />
            SMART WASTE MANAGEMENT
          </div>

          {/* Heading */}
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
            Turning Waste into a{" "}
            <span className="text-[#4ADE80]">
              Better Tomorrow.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-2xl text-base leading-8 text-green-50/85 sm:text-lg">
            A cleaner community starts with responsible
            waste collection and recycling. Join EcoNexa
            to make a difference and build a sustainable future.
          </p>

          {/* Buttons */}
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/dashboard/request-pickup"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-7 py-4 font-semibold text-white shadow-lg shadow-green-900/30 transition hover:bg-[#15803D] hover:-translate-y-1"
            >
              Request Pickup
              <ArrowRight size={19} />
            </Link>

            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-white/50 bg-white/10 px-7 py-4 font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#14532D] dark:hover:bg-slate-900 dark:hover:text-green-200"
            >
              <Leaf size={19} />
              Explore Services
            </Link>
          </div>

          {/* Bottom Info */}
          <div className="mt-12 flex flex-wrap items-center gap-6 text-sm text-green-100/80">
            <span className="flex items-center gap-2">
              <Recycle size={17} className="text-[#4ADE80]" />
              Responsible Recycling
            </span>

            <span className="flex items-center gap-2">
              <Leaf size={17} className="text-[#4ADE80]" />
              Sustainable Future
            </span>
          </div>
        </motion.div>
      </div>

      {/* Bottom Decoration */}
      <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#16A34A] via-[#22C55E] to-[#2563EB]" />
    </section>
  );
}
