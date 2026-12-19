
"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Leaf,
  BarChart3,
  Users,
  HeartHandshake,
} from "lucide-react";
import SectionHeading from "./SectionHeading";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Reliable Service",
    description:
      "A structured collection process with request tracking and responsible operators.",
  },
  {
    icon: Clock,
    title: "Convenient Scheduling",
    description:
      "Choose your preferred pickup date and time without unnecessary hassle.",
  },
  {
    icon: Leaf,
    title: "Eco-Friendly Approach",
    description:
      "Encouraging recycling and responsible waste disposal for a cleaner planet.",
  },
  {
    icon: BarChart3,
    title: "Transparent Tracking",
    description:
      "Track request progress, collection details and payment information.",
  },
  {
    icon: Users,
    title: "Organized Management",
    description:
      "Dedicated admin and operator workflows help keep collection organized.",
  },
  {
    icon: HeartHandshake,
    title: "Community Impact",
    description:
      "Every responsible waste management decision contributes to a healthier community.",
  },
];

export default function WhyChooseSection() {
  return (
    <section className="bg-white px-4 py-20 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Why EcoNexa"
          title="Why Choose EcoNexa?"
          description="We combine smart technology and responsible waste management to make a meaningful difference."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:bg-green-50/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-green-950/20"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                  <Icon size={25} />
                </div>

                <h3 className="mb-2 text-lg font-bold text-green-950 dark:text-green-50">
                  {benefit.title}
                </h3>

                <p className="leading-7 text-slate-600 dark:text-slate-400">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
