
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Leaf,
  Target,
  Eye,
  Heart,
  Recycle,
  ArrowRight,
  ShieldCheck,
  Users,
  Globe,
} from "lucide-react";

const values = [
  {
    icon: Leaf,
    title: "Sustainability",
    description:
      "Promoting responsible waste management and sustainable habits for a cleaner planet.",
  },
  {
    icon: ShieldCheck,
    title: "Responsibility",
    description:
      "Encouraging everyone to take responsibility for protecting our environment.",
  },
  {
    icon: Users,
    title: "Community",
    description:
      "Connecting people with smarter waste collection and recycling solutions.",
  },
  {
    icon: Heart,
    title: "Innovation",
    description:
      "Using modern technology to make waste management easier and more effective.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7 },
  },
};

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-white dark:bg-slate-950">

      {/* HERO */}
      <section className="relative min-h-[650px]">
        <Image
          src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e"
          alt="Beautiful green forest representing a sustainable future"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-green-950/90 via-green-950/70 to-green-950/20" />

        <div className="relative z-10 mx-auto flex min-h-[650px] max-w-7xl items-center px-4 py-24 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-green-100 backdrop-blur">
              <Leaf size={17} />
              Discover EcoNexa
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-7xl">
              Turning Waste Into a{" "}
              <span className="text-green-400">
                Better Tomorrow.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-green-50">
              We are building a smarter and more sustainable future
              through organized waste collection, responsible recycling
              and environmental awareness.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-xl bg-green-500 px-7 py-4 font-bold text-white transition hover:bg-green-600"
              >
                Explore Services
                <ArrowRight size={19} />
              </Link>

              <Link
                href="/register"
                className="rounded-xl border border-white/60 px-7 py-4 font-bold text-white transition hover:bg-white/10"
              >
                Join Our Community
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="relative h-[420px] overflow-hidden rounded-3xl">
              <Image
                src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b"
                alt="Responsible recycling and waste management"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 hover:scale-110"
              />
            </div>

            <div className="absolute -bottom-7 -right-3 rounded-2xl bg-green-600 p-6 text-white shadow-xl sm:-right-7">
              <Recycle size={35} />
              <p className="mt-3 font-bold">Think Green</p>
              <p className="text-sm text-green-100">Live Sustainably</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="font-bold uppercase tracking-widest text-green-600 dark:text-green-400">
              Our Story
            </span>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-green-950 dark:text-white sm:text-4xl">
              Making Waste Management Smarter and Simpler
            </h2>

            <p className="mt-6 leading-8 text-slate-600 dark:text-slate-400">
              Waste management plays an important role in building
              healthier communities. EcoNexa aims to simplify this
              process with a technology-driven waste collection
              and recycling platform.
            </p>

            <p className="mt-4 leading-8 text-slate-600 dark:text-slate-400">
              Our platform connects customers, administrators and
              collection operators through one organized system.
              From pickup requests to recycling records, we aim
              to make the entire journey more transparent.
            </p>

            <div className="mt-8 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400">
                <Globe size={25} />
              </div>

              <p className="font-semibold text-green-950 dark:text-green-100">
                Building a cleaner and greener community together.
              </p>
            </div>
          </motion.div>

        </div>
      </section>

      {/* MISSION AND VISION */}
      <section className="bg-green-50/70 px-4 py-24 dark:bg-slate-900/60 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          <div>
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="rounded-3xl bg-white p-8 shadow-sm dark:bg-slate-950 sm:p-10"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                <Target size={30} />
              </div>

              <h3 className="mt-6 text-2xl font-bold text-green-950 dark:text-white">
                Our Mission
              </h3>

              <p className="mt-4 leading-8 text-slate-600 dark:text-slate-400">
                To make waste collection and recycling accessible
                through smart technology, organized services and
                environmental awareness.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mt-6 rounded-3xl bg-green-700 p-8 text-white shadow-sm sm:p-10"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <Eye size={30} />
              </div>

              <h3 className="mt-6 text-2xl font-bold">
                Our Vision
              </h3>

              <p className="mt-4 leading-8 text-green-50">
                To contribute to cleaner communities where waste
                is managed responsibly and recyclable resources
                are valued.
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative h-[500px] overflow-hidden rounded-3xl"
          >
            <Image
              src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05"
              alt="Green mountains and natural environment"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>

        </div>
      </section>

      {/* VALUES */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="font-bold uppercase tracking-widest text-green-600 dark:text-green-400">
              What Drives Us
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-green-950 dark:text-white sm:text-4xl">
              The Values Behind EcoNexa
            </h2>

            <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
              Our values guide every step toward a smarter and
              more sustainable future.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <motion.div
                  key={value.title}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.12 }}
                  whileHover={{ y: -8 }}
                  className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                    <Icon size={28} />
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-green-950 dark:text-white">
                    {value.title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-600 dark:text-slate-400">
                    {value.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl"
        >
          <Image
            src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e"
            alt="Lush green forest"
            fill
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-green-950/80" />

          <div className="relative z-10 px-6 py-20 text-center sm:px-12">
            <h2 className="text-3xl font-extrabold text-white sm:text-5xl">
              Be Part of a Greener Tomorrow
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-8 text-green-100">
              Start making responsible waste management decisions
              and help create a cleaner community.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-green-500 px-7 py-4 font-bold text-white transition hover:bg-green-600"
            >
              Get Started
              <ArrowRight size={19} />
            </Link>
          </div>
        </motion.div>
      </section>

    </main>
  );
}
