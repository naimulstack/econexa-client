"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Recycle,
  Search,
  Leaf,
  Package,
  Sprout,
  Truck,
  Scale,
  ShieldCheck,
  LoaderCircle,
  RefreshCw,
  Trash2,
} from "lucide-react"
import { apiClient } from "@/lib/apiClient"

interface WasteCategory {
  _id: string
  name: string
  slug?: string
  description?: string
  acceptedExamples?: string[]
  pricePerKg?: number
  imageUrl?: string
  isActive: boolean
}

interface CategoryApiResponse {
  success?: boolean
  data?:
    | WasteCategory[]
    | {
        categories?: WasteCategory[]
        data?: WasteCategory[]
      }
  categories?: WasteCategory[]
}

export default function WasteCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")

  const fetchCategories = async () => {
    try {
      setLoading(true)
      setError("")

      const response = await apiClient<WasteCategory[]>("/categories/active")
      const categoryList = Array.isArray(response.data) ? response.data : []

      setCategories(categoryList.filter((item) => item.isActive))
    } catch (err) {
      console.error("Failed to fetch waste categories:", err)
      setError("Unable to load waste categories. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const keyword = search.toLowerCase()

      return (
        category.name.toLowerCase().includes(keyword) ||
        category.description?.toLowerCase().includes(keyword) ||
        category.acceptedExamples?.some((item) =>
          item.toLowerCase().includes(keyword)
        )
      )
    })
  }, [categories, search])

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#1E293B] dark:bg-[#0B1220] dark:text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F0FDF4] via-white to-[#EFF6FF] dark:from-[#052E16] dark:via-[#0B1220] dark:to-[#172554]">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#22C55E]/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#2563EB]/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#16A34A]/20 bg-[#DCFCE7] px-4 py-2 text-sm font-semibold text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#86EFAC]">
              <Recycle size={17} />
              Waste Management & Recycling
            </div>

            <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Know Your Waste,
              <span className="mt-2 block text-[#16A34A]">
                Make a Greener Choice.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-[#475569] dark:text-slate-300">
              Discover what types of waste EcoNexa collects. Learn how to
              separate your waste properly and turn everyday waste into valuable
              resources for a cleaner environment.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/dashboard/request-pickup"
                className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 font-semibold text-white shadow-lg shadow-green-600/20 transition hover:bg-[#15803D]"
              >
                Request a Pickup
                <ArrowRight size={18} />
              </Link>

              <a
                href="#categories"
                className="inline-flex items-center gap-2 rounded-xl border border-[#16A34A]/30 bg-white px-6 py-3.5 font-semibold text-[#15803D] transition hover:bg-[#F0FDF4] dark:bg-slate-900 dark:text-[#86EFAC] dark:hover:bg-slate-800"
              >
                Explore Categories
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-[#64748B] dark:text-slate-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-[#16A34A]" size={19} />
                Responsible Recycling
              </div>
              <div className="flex items-center gap-2">
                <Leaf className="text-[#16A34A]" size={19} />
                Greener Future
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-5 rounded-[2rem] bg-[#16A34A]/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/70 p-3 shadow-2xl dark:border-white/10 dark:bg-slate-800/60">
              <img
                src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1100&q=85"
                alt="Waste sorting and recycling"
                className="h-[350px] w-full rounded-[1.5rem] object-cover sm:h-[430px]"
              />

              <div className="absolute right-7 bottom-7 left-7 rounded-2xl border border-white/50 bg-white/90 p-5 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-slate-900/90">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D] dark:text-[#86EFAC]">
                    <Recycle size={25} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#14532D] dark:text-white">
                      Waste Today, Resource Tomorrow
                    </h3>
                    <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                      Small actions create a big impact.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section id="categories" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-sm font-bold tracking-[0.2em] text-[#16A34A] uppercase">
              Explore Waste Types
            </span>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Our Waste Categories
            </h2>

            <p className="mt-4 leading-7 text-[#64748B] dark:text-slate-400">
              Explore our accepted waste categories and discover what materials
              you can submit for collection.
            </p>
          </div>

          {/* Search */}
          <div className="mx-auto mb-10 max-w-xl">
            <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-sm transition focus-within:border-[#16A34A] focus-within:ring-2 focus-within:ring-[#16A34A]/10 dark:border-slate-700 dark:bg-slate-900">
              <Search size={20} className="text-[#64748B]" />
              <input
                type="text"
                placeholder="Search waste categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#94A3B8]"
              />
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="h-52 bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-4 p-6">
                    <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-10 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center dark:border-red-900 dark:bg-red-950/20">
              <p className="font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
              <button
                onClick={fetchCategories}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-5 py-2.5 font-semibold text-white hover:bg-[#15803D]"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && filteredCategories.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#86EFAC]">
                <Trash2 size={30} />
              </div>
              <h3 className="mt-5 text-xl font-bold">
                {search ? "No matching categories" : "No categories available"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B] dark:text-slate-400">
                {search
                  ? "Try searching with a different category name or material."
                  : "Waste categories will appear here when they become available."}
              </p>
            </div>
          )}

          {/* Category Cards */}
          {!loading && !error && filteredCategories.length > 0 && (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCategories.map((category) => (
                <article
                  key={category._id}
                  className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#16A34A]/40 hover:shadow-xl hover:shadow-green-900/5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative h-52 overflow-hidden bg-[#F0FDF4] dark:bg-slate-800">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#16A34A]">
                        <Package size={60} strokeWidth={1.2} />
                      </div>
                    )}

                    <div className="absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#15803D] shadow-sm dark:bg-slate-900/90 dark:text-[#86EFAC]">
                      <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#22C55E]" />
                      Accepted Category
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold transition group-hover:text-[#16A34A]">
                      {category.name}
                    </h3>

                    <p className="mt-3 min-h-[48px] text-sm leading-6 text-[#64748B] dark:text-slate-400">
                      {category.description ||
                        "Explore accepted materials in this waste category."}
                    </p>

                    <div className="mt-5">
                      <p className="mb-2 text-xs font-bold tracking-wider text-[#64748B] uppercase">
                        Accepted Materials
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {category.acceptedExamples?.length ? (
                          category.acceptedExamples.slice(0, 4).map((item) => (
                            <span
                              key={item}
                              className="rounded-lg bg-[#F0FDF4] px-3 py-1.5 text-xs font-medium text-[#166534] dark:bg-[#14532D]/30 dark:text-[#86EFAC]"
                            >
                              {item}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-[#94A3B8]">
                            Contact support for accepted materials.
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="my-5 border-t border-[#E2E8F0] dark:border-slate-800" />

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#64748B]">
                          Collection Price
                        </p>
                        <p className="mt-1 text-xl font-bold text-[#16A34A]">
                          {typeof category.pricePerKg === "number"
                            ? `৳${category.pricePerKg}`
                            : "Not available"}
                          {typeof category.pricePerKg === "number" && (
                            <span className="ml-1 text-xs font-medium text-[#64748B]">
                              / kg
                            </span>
                          )}
                        </p>
                      </div>

                      <Link
                        href={`/dashboard/request-pickup?category=${category._id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#15803D]"
                      >
                        Select
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sorting Guide */}
      <section className="bg-[#F0FDF4] py-20 dark:bg-[#052E16]/30">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-sm font-bold tracking-[0.2em] text-[#16A34A] uppercase">
              Simple Guidelines
            </span>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Sort Better, Recycle Better
            </h2>
            <p className="mt-4 leading-7 text-[#64748B] dark:text-slate-400">
              Follow these simple steps before handing over your waste.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Package,
                title: "Separate Waste",
                description:
                  "Keep different types of waste in separate containers.",
              },
              {
                icon: Recycle,
                title: "Clean Materials",
                description:
                  "Clean recyclable materials when possible before storage.",
              },
              {
                icon: ShieldCheck,
                title: "Keep It Safe",
                description:
                  "Store waste safely and keep hazardous materials separate.",
              },
              {
                icon: Leaf,
                title: "Check Categories",
                description:
                  "Check accepted materials before submitting your request.",
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#DCFCE7] bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg dark:border-[#166534]/40 dark:bg-slate-900"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#86EFAC]">
                    <Icon size={27} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#64748B] dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold tracking-[0.2em] text-[#16A34A] uppercase">
              Easy Process
            </span>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              How EcoNexa Works
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Search,
                step: "01",
                title: "Explore Categories",
                description:
                  "Find the waste categories and materials accepted by EcoNexa.",
              },
              {
                icon: Package,
                step: "02",
                title: "Request Pickup",
                description: "Select your waste and submit a pickup request.",
              },
              {
                icon: Truck,
                step: "03",
                title: "Waste Collection",
                description:
                  "Our operator collects and measures your actual waste.",
              },
              {
                icon: Scale,
                step: "04",
                title: "Pay Your Bill",
                description:
                  "Receive your final bill based on actual collected weight and pay it.",
              },
            ].map((item, index) => {
              const Icon = item.icon

              return (
                <div key={item.step} className="relative">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#86EFAC]">
                      <Icon size={26} />
                    </div>
                    <span className="text-4xl font-black text-[#DCFCE7] dark:text-[#14532D]">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#64748B] dark:text-slate-400">
                    {item.description}
                  </p>

                  {index !== 3 && (
                    <ArrowRight className="absolute top-5 -right-5 hidden text-[#22C55E]/50 lg:block" />
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-12 rounded-2xl border border-[#DCFCE7] bg-[#F0FDF4] p-5 text-center dark:border-[#166534]/40 dark:bg-[#052E16]/30">
            <p className="text-sm font-medium text-[#166534] dark:text-[#86EFAC]">
              <ShieldCheck className="mr-2 inline-block" size={18} />
              No upfront payment required. Pay only after your waste has been
              collected, weighed and your final bill has been generated.
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-20 md:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#14532D] via-[#15803D] to-[#16A34A] px-6 py-16 text-center text-white sm:px-12">
          <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-[#86EFAC]/20 blur-3xl" />

          <div className="relative">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
              <Sprout size={34} />
            </div>

            <h2 className="mt-6 text-3xl font-bold sm:text-4xl">
              Ready to Make Your Waste Matter?
            </h2>

            <p className="mx-auto mt-4 max-w-xl leading-7 text-green-50/90">
              Take a small step towards a cleaner environment. Schedule your
              waste collection with EcoNexa today.
            </p>

            <Link
              href="/dashboard/request-pickup"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-[#15803D] shadow-lg transition hover:bg-[#F0FDF4]"
            >
              Request a Pickup
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
