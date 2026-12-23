
"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Truck,
  Recycle,
  BrainCircuit,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Leaf,
  CalendarCheck,
  ShieldCheck,
  Scale,
} from "lucide-react"
import { useSession } from "@/lib/auth-client"

const services = [
  {
    icon: Truck,
    title: "Smart Waste Collection",
    description:
      "Schedule convenient waste pickups from your home or business through an organized collection process.",
    image:
      "https://plus.unsplash.com/premium_photo-1661963024527-c855211ad31d",
    features: [
      "Easy online pickup requests",
      "Preferred pickup scheduling",
      "Request status tracking",
      "Dedicated collection operators",
    ],
    color:
      "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400",
  },
  {
    icon: Recycle,
    title: "Recycling Management",
    description:
      "Encourage responsible recycling by separating waste and tracking recyclable materials.",
    image:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b",
    features: [
      "Waste category management",
      "Actual weight recording",
      "Recycling progress tracking",
      "Responsible waste processing",
    ],
    color:
      "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  {
    icon: BrainCircuit,
    title: "AI Recycling Assistance",
    description:
      "Get intelligent guidance about waste categories, recycling methods and sustainable practices.",
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995",
    features: [
      "Waste category guidance",
      "Recycling recommendations",
      "Waste reduction suggestions",
      "Eco-friendly guidance",
    ],
    color:
      "bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
  },
  {
    icon: GraduationCap,
    title: "Environmental Awareness",
    description:
      "Discover simple ways to reduce waste and develop sustainable everyday habits.",
    image:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09",
    features: [
      "Waste segregation education",
      "Plastic reduction tips",
      "Composting awareness",
      "Sustainable lifestyle guidance",
    ],
    color:
      "bg-teal-100 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400",
  },
]

const steps = [
  {
    icon: CalendarCheck,
    title: "Request",
    description: "Submit your waste collection request.",
  },
  {
    icon: ShieldCheck,
    title: "Confirmation",
    description: "Admin reviews and assigns an operator.",
  },
  {
    icon: Scale,
    title: "Collection",
    description: "Operator records the actual waste weight.",
  },
  {
    icon: Recycle,
    title: "Recycling",
    description: "Complete payment and recycling processing.",
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
}

export default function ServicesPage() {
  const { data: session, isPending } = useSession()

  const ctaHref = isPending
    ? "#"
    : session
      ? "/dashboard/request-pickup"
      : "/login"

  const ctaLabel = isPending
    ? "Please wait..."
    : session
      ? "Request Pickup"
      : "Get Started"

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPending) {
      e.preventDefault()
    }
  }

  return (
    <main className="overflow-hidden bg-white dark:bg-slate-950">
      {/* HERO */}
      <section className="relative flex min-h-[580px] items-center">
        <Image
          src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09"
          alt="Sustainable green environment"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-green-950/90 via-green-950/70 to-green-950/30" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-green-100 backdrop-blur">
              <Leaf size={16} />
              EcoNexa Services
            </span>

            <h1 className="mt-7 text-4xl leading-tight font-extrabold text-white sm:text-5xl lg:text-7xl">
              Smarter Services for a{" "}
              <span className="text-green-400">Cleaner Planet</span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-green-50">
              Discover smarter waste collection, recycling management and
              AI-powered guidance designed to make sustainable living easier.
            </p>

            <Link
              href={ctaHref}
              onClick={handleCtaClick}
              aria-disabled={isPending}
              className={`mt-9 inline-flex items-center gap-2 rounded-xl bg-green-500 px-7 py-4 font-bold text-white transition hover:bg-green-600 ${
                isPending ? "cursor-not-allowed opacity-70" : ""
              }`}
            >
              {ctaLabel}
              <ArrowRight size={19} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="font-bold tracking-widest text-green-600 uppercase dark:text-green-400">
              What We Do
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-green-950 sm:text-4xl dark:text-white">
              Our Smart Eco Services
            </h2>

            <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
              Explore our solutions for a more organized and environmentally
              responsible future.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {services.map((service, index) => {
              const Icon = service.icon

              return (
                <motion.article
                  key={service.title}
                  initial={{ opacity: 0, y: 45 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.12 }}
                  whileHover={{ y: -7 }}
                  className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                    <div
                      className={`absolute bottom-5 left-6 flex h-14 w-14 items-center justify-center rounded-xl shadow-lg dark:bg-slate-900 ${service.color}`}
                    >
                      <Icon size={28} />
                    </div>
                  </div>

                  <div className="p-7 sm:p-8">
                    <h3 className="text-2xl font-bold text-green-950 dark:text-white">
                      {service.title}
                    </h3>

                    <p className="mt-3 leading-7 text-slate-600 dark:text-slate-400">
                      {service.description}
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {service.features.map((feature) => (
                        <div
                          key={feature}
                          className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0 text-green-600 dark:text-green-400"
                          />
                          {feature}
                        </div>
                      ))}
                    </div>

                    <Link
                      href={ctaHref}
                      onClick={handleCtaClick}
                      aria-disabled={isPending}
                      className={`mt-7 inline-flex items-center gap-2 font-bold text-green-600 transition hover:gap-3 dark:text-green-400 ${
                        isPending ? "cursor-not-allowed opacity-70" : ""
                      }`}
                    >
                      {ctaLabel}
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </motion.article>
              )
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-green-50/70 px-4 py-24 sm:px-6 lg:px-8 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-bold tracking-widest text-green-600 uppercase dark:text-green-400">
              Simple Process
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-green-950 sm:text-4xl dark:text-white">
              How Our Services Work
            </h2>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon

              return (
                <motion.div
                  key={step.title}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.12 }}
                  className="text-center"
                >
                  <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-green-600 text-white shadow-lg">
                    <Icon size={32} />

                    <span className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-green-950 dark:text-white">
                    {step.title}
                  </h3>

                  <p className="mx-auto mt-3 max-w-xs leading-7 text-slate-600 dark:text-slate-400">
                    {step.description}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* IMAGE CTA */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl"
        >
          <Image
            src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05"
            alt="Beautiful natural green landscape"
            fill
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-green-950/80" />

          <div className="relative z-10 px-6 py-20 text-center sm:px-12">
            <h2 className="text-3xl font-extrabold text-white sm:text-5xl">
              Ready to Make a Difference?
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-8 text-green-100">
              Join EcoNexa and take your first step toward smarter waste
              collection and responsible recycling.
            </p>

            <Link
              href={ctaHref}
              onClick={handleCtaClick}
              aria-disabled={isPending}
              className={`mt-8 inline-flex items-center gap-2 rounded-xl bg-green-500 px-7 py-4 font-bold text-white transition hover:bg-green-600 ${
                isPending ? "cursor-not-allowed opacity-70" : ""
              }`}
            >
              {session ? "Request Pickup" : "Join EcoNexa"}
              {isPending ? "Please wait..." : ""}
              <ArrowRight size={19} />
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  )
}
