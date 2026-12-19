
"use client";

import { motion } from "framer-motion";
import { Recycle, Truck, Leaf } from "lucide-react";

const items = [
  {
    icon: Truck,
    title: "Smart Collection",
    description: "Organized waste pickup management.",
  },
  {
    icon: Recycle,
    title: "Better Recycling",
    description: "Responsible waste sorting and recycling.",
  },
  {
    icon: Leaf,
    title: "Greener Future",
    description: "Building cleaner and healthier communities.",
  },
];

export default function ImpactSection() {
  return (
    <section className="border-y border-green-100 bg-green-50 py-16 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:grid-cols-3 lg:px-8">
        {items.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="flex items-center gap-4 rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800"
            >
              <div className="rounded-xl bg-green-100 p-4 text-green-700 dark:bg-green-900 dark:text-green-400">
                <Icon size={28} />
              </div>

              <div>
                <h3 className="font-bold text-slate-800 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
