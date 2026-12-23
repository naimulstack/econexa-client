
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Recycle, Leaf } from "lucide-react";

export default function CTASection() {
  return (
    <section className="bg-white px-4 py-20 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-green-700 via-green-600 to-teal-600 px-7 py-16 text-center shadow-xl sm:px-12"
        >
          <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl" />

          <div className="relative mx-auto max-w-3xl">
            <div className="mb-6 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-white">
                <Recycle size={34} />
              </div>
            </div>

            <p className="mb-4 flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-widest text-green-100">
              <Leaf size={16} />
              Join the Green Movement
            </p>

            <h2 className="mb-6 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              Let&apos;s Build a Cleaner Tomorrow Together
            </h2>

            <p className="mx-auto mb-9 max-w-2xl leading-8 text-green-50">
              Take the first step towards responsible waste management.
              Schedule your pickup and become part of a greener community.
            </p>

            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-green-800 transition hover:bg-green-50 dark:bg-slate-900 dark:text-green-200 dark:hover:bg-green-950/40"
              >
                Get Started
                <ArrowRight size={19} />
              </Link>

              <Link
                href="/services"
                className="inline-flex items-center justify-center rounded-xl border border-white/50 px-7 py-4 font-bold text-white transition hover:bg-white/10"
              >
                Explore Services
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
