
"use client";

import { motion } from "framer-motion";
import {
  Leaf,
  Recycle,
  Droplets,
  Lightbulb,
  ArrowUpRight,
} from "lucide-react";
import SectionHeading from "./SectionHeading";

const tips = [
  {
    icon: Recycle,
    number: "01",
    title: "Practice Waste Segregation",
    description:
      "Separate organic, recyclable and non-recyclable waste to make disposal easier and more effective.",
    color: "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400",
  },
  {
    icon: Droplets,
    number: "02",
    title: "Reduce Plastic Pollution",
    description:
      "Choose reusable bags and bottles to reduce unnecessary single-use plastic waste.",
    color: "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  {
    icon: Leaf,
    number: "03",
    title: "Support Composting",
    description:
      "Turn suitable organic waste into compost and give nutrients back to the soil.",
    color: "bg-teal-100 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
  },
  {
    icon: Lightbulb,
    number: "04",
    title: "Make Sustainable Choices",
    description:
      "Repair, reuse and recycle materials instead of throwing away items unnecessarily.",
    color: "bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
  },
];

export default function AwarenessSection() {
  return (
    <section className="bg-green-50/60 px-4 py-20 dark:bg-slate-900/60 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Learn & Protect"
          title="Small Habits, Big Environmental Impact"
          description="Discover simple everyday practices that help protect our planet and build a sustainable future."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {tips.map((tip, index) => {
            const Icon = tip.icon;

            return (
              <motion.div
                key={tip.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-xl ${tip.color}`}
                  >
                    <Icon size={27} />
                  </div>

                  <span className="text-3xl font-extrabold text-slate-200 dark:text-slate-800">
                    {tip.number}
                  </span>
                </div>

                <h3 className="mb-3 text-lg font-bold text-green-950 dark:text-green-50">
                  {tip.title}
                </h3>

                <p className="leading-7 text-slate-600 dark:text-slate-400">
                  {tip.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
