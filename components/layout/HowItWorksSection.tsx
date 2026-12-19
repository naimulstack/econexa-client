
"use client";

import { motion } from "framer-motion";
import {
  ClipboardList,
  CheckCircle2,
  Truck,
  Recycle,
} from "lucide-react";
import SectionHeading from "./SectionHeading";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Request a Pickup",
    description:
      "Select waste categories, provide estimated weights and submit your pickup request.",
  },
  {
    number: "02",
    icon: CheckCircle2,
    title: "Get Confirmation",
    description:
      "Our admin reviews your request and assigns an operator for collection.",
  },
  {
    number: "03",
    icon: Truck,
    title: "Waste Collection",
    description:
      "The assigned operator visits your location and records the actual waste weight.",
  },
  {
    number: "04",
    icon: Recycle,
    title: "Payment & Recycling",
    description:
      "Complete your payment and let us process recyclable waste responsibly.",
  },
];

export default function HowItWorksSection() {
  return (
    <section className="bg-green-50/70 px-4 py-20 dark:bg-slate-900/60 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Simple Process"
          title="How EcoNexa Works"
          description="Four simple steps to make your waste management smarter and more sustainable."
        />

        <div className="relative mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="relative text-center"
              >
                <div className="relative mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-green-600 text-white shadow-lg dark:border-slate-800">
                  <Icon size={32} />

                  <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {step.number}
                  </span>
                </div>

                <h3 className="mb-3 text-xl font-bold text-green-950 dark:text-green-50">
                  {step.title}
                </h3>

                <p className="mx-auto max-w-xs leading-7 text-slate-600 dark:text-slate-400">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
