
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Truck,
  Recycle,
  GraduationCap,
  ArrowUpRight,
} from "lucide-react";
import SectionHeading from "./SectionHeading";

const services = [
  {
    icon: Truck,
    title: "Smart Waste Collection",
    description:
      "Schedule convenient waste pickups from your home or business with our organized collection service.",
    color: "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400",
  },
  {
    icon: Recycle,
    title: "Waste Recycling",
    description:
      "Turn recyclable waste into valuable resources and help reduce environmental pollution.",
    color: "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  {
    icon: GraduationCap,
    title: "Eco Awareness",
    description:
      "Learn practical waste management techniques and discover how small actions create a greener future.",
    color: "bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
  },
];

export default function ServicesSection() {
  return (
    <section className="bg-white px-4 py-20 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="What We Offer"
          title="Our Smart Eco Services"
          description="Simple, reliable and sustainable solutions for a cleaner environment."
        />

        <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.12 }}
                className="group rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-green-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
              >
                <div
                  className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${service.color}`}
                >
                  <Icon size={30} />
                </div>

                <h3 className="mb-3 text-xl font-bold text-green-950 dark:text-green-50">
                  {service.title}
                </h3>

                <p className="mb-6 leading-7 text-slate-600 dark:text-slate-400">
                  {service.description}
                </p>

                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 font-semibold text-green-600 transition-colors hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                >
                  Explore Service
                  <ArrowUpRight size={18} />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
