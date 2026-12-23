
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Leaf,
  Recycle,
  Search,
  RefreshCw,
  PackageCheck,
  Sparkles,
  Weight,
} from "lucide-react";

import {
  getActiveCategories,
  type CategoryItem,
} from "@/lib/services/category.service";

type Category = CategoryItem;

const fallbackImage =
  "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let active = true;

    getActiveCategories()
      .then((categoryData) => {
        if (!active) return;
        setCategories(
          categoryData.filter((category) => category.isActive !== false),
        );
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Something went wrong.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const categoryData = await getActiveCategories();
      setCategories(
        categoryData.filter((category) => category.isActive !== false),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesSearch =
        category.name.toLowerCase().includes(search.toLowerCase()) ||
        category.description?.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "budget" && (category.pricePerKg ?? Infinity) <= 30) ||
        (filter === "premium" && (category.pricePerKg ?? 0) > 30);

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, filter]);

  return (
    <main className="min-h-screen bg-[#F8FAFC] dark:bg-[#020617]">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F0FDF4] via-white to-[#DBEAFE] px-5 py-24 dark:from-[#052E16] dark:via-[#0F172A] dark:to-[#172554] md:py-32">

        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-green-300/20 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">

          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-4 py-2 text-sm font-semibold text-green-700 shadow-sm dark:border-green-800 dark:bg-green-950/50 dark:text-green-400">
              <Leaf size={16} />
              Explore Waste Categories
            </div>

            <h1 className="text-4xl font-extrabold leading-tight text-[#14532D] dark:text-green-50 md:text-6xl">
              Every Waste Has
              <span className="block text-[#16A34A] dark:text-green-400">
                a New Purpose.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 dark:text-slate-300 md:text-lg">
              Discover the waste materials we collect and recycle.
              Choose the right category and help us build a cleaner,
              greener tomorrow.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/dashboard/request-pickup"
                className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 font-semibold text-white shadow-lg shadow-green-600/20 transition hover:-translate-y-1 hover:bg-[#15803D]"
              >
                Request Pickup <ArrowRight size={18} />
              </Link>

              <a
                href="#category-list"
                className="rounded-xl border border-green-200 bg-white px-6 py-3.5 font-semibold text-[#14532D] transition hover:bg-green-50 dark:border-green-800 dark:bg-slate-900 dark:text-green-300 dark:hover:bg-green-950/40"
              >
                Explore Categories
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-r from-green-400/30 to-blue-400/30 blur-2xl" />

            <div className="relative overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl dark:border-slate-800">
              <Image
                src={fallbackImage}
                alt="Waste recycling and environmental protection"
                width={900}
                height={650}
                priority
                unoptimized
                className="h-[320px] w-full object-cover md:h-[440px]"
              />
            </div>

            <div className="absolute -bottom-6 -left-4 rounded-2xl bg-white p-4 shadow-xl dark:bg-slate-900 md:left-[-30px]">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-100 p-3 text-green-700 dark:bg-green-900/50 dark:text-green-400">
                  <Recycle size={25} />
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white">
                    Recycle More
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Waste less, live better
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* CATEGORY INTRO */}
      <section className="px-5 pt-24 pb-10">
        <div className="mx-auto max-w-7xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="font-semibold uppercase tracking-[3px] text-[#16A34A] dark:text-green-400">
              What We Collect
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-[#14532D] dark:text-green-50 md:text-5xl">
              Explore Waste Categories
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600 dark:text-slate-400">
              Find the right category for your waste. Our collection
              categories and prices are managed dynamically by EcoNexa.
            </p>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                icon: PackageCheck,
                title: "Available Categories",
                value: categories.length,
              },
              {
                icon: Recycle,
                title: "Responsible Recycling",
                value: "Eco Friendly",
              },
              {
                icon: Weight,
                title: "Transparent Pricing",
                value: "Per KG",
              },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <item.icon className="mb-4 text-[#16A34A] dark:text-green-400" size={30} />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {item.title}
                </p>
                <h3 className="mt-2 text-xl font-bold text-[#14532D] dark:text-green-300">
                  {item.value}
                </h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORY LIST */}
      <section id="category-list" className="px-5 py-16">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="font-semibold uppercase tracking-widest text-[#16A34A] dark:text-green-400">
                Our Collection List
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[#14532D] dark:text-green-50 md:text-4xl">
                Available Categories
              </h2>
              <p className="mt-3 text-slate-500 dark:text-slate-400">
                Browse our active waste collection categories.
              </p>
            </div>

            <button
              onClick={refreshCategories}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-green-200 px-5 py-3 font-semibold text-green-700 transition hover:bg-green-50 dark:border-green-800 dark:text-green-400 dark:hover:bg-green-950/30 md:self-auto"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="mb-10 flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search waste categories..."
                className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-slate-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-green-900"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: "All Categories", value: "all" },
                { label: "Budget", value: "budget" },
                { label: "Premium", value: "premium" },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  className={`rounded-xl px-5 py-3 font-semibold transition ${
                    filter === item.value
                      ? "bg-[#16A34A] text-white shadow-lg shadow-green-600/20"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-green-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="h-56 bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-4 p-6">
                    <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center dark:border-red-900 dark:bg-red-950/20">
              <p className="font-semibold text-red-600 dark:text-red-400">
                {error}
              </p>
              <button
                onClick={refreshCategories}
                className="mt-5 rounded-xl bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && filteredCategories.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <Search className="mx-auto text-slate-400" size={45} />
              <h3 className="mt-5 text-xl font-bold text-slate-800 dark:text-white">
                No Categories Found
              </h3>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Try another search keyword or filter.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-5 font-semibold text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* CATEGORY CARDS */}
          {!loading && !error && filteredCategories.length > 0 && (
            <motion.div
              layout
              className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredCategories.map((category, index) => (
                <motion.article
                  layout
                  key={category._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.07 }}
                  whileHover={{ y: -8 }}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-xl hover:shadow-green-900/10 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative h-56 overflow-hidden bg-green-50 dark:bg-slate-800">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = fallbackImage;
                        }}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Recycle size={65} className="text-green-400" />
                      </div>
                    )}

                    <div className="absolute left-4 top-4 rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-green-700 shadow-sm backdrop-blur dark:bg-slate-900/90 dark:text-green-300">
                      <span className="flex items-center gap-1">
                        <Leaf size={13} />
                        Recyclable Category
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-[#14532D] transition group-hover:text-[#16A34A] dark:text-green-300 dark:group-hover:text-green-400">
                      {category.name}
                    </h3>

                    <p className="mt-3 min-h-[52px] text-sm leading-7 text-slate-500 dark:text-slate-400">
                      {category.description ||
                        "Help us collect and recycle this waste responsibly."}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Collection Price
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-[#16A34A] dark:text-green-400">
                          {typeof category.pricePerKg === "number"
                            ? `৳${category.pricePerKg}`
                            : "Contact us"}
                          {typeof category.pricePerKg === "number" && (
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              {" "}/ kg
                            </span>
                          )}
                        </p>
                      </div>

                      <Link
                        href="/dashboard/request-pickup"
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700 transition group-hover:bg-[#16A34A] group-hover:text-white dark:bg-green-950/50 dark:text-green-400"
                        aria-label={`Request pickup for ${category.name}`}
                      >
                        <ArrowRight size={20} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* AWARENESS CTA */}
      <section className="px-5 pb-24 pt-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#14532D] via-[#166534] to-[#2563EB] px-7 py-16 text-center md:px-16"
        >
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <Sparkles className="relative mx-auto mb-5 text-green-200" size={38} />

          <h2 className="relative text-3xl font-extrabold text-white md:text-5xl">
            Ready to Make a Difference?
          </h2>

          <p className="relative mx-auto mt-5 max-w-2xl leading-8 text-green-50/90">
            Start your waste collection journey with EcoNexa.
            Every responsible action brings us closer to a cleaner planet.
          </p>

          <Link
            href="/dashboard/request-pickup"
            className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-[#14532D] transition hover:-translate-y-1 hover:bg-green-50 dark:bg-slate-900 dark:text-green-200 dark:hover:bg-green-950/40"
          >
            Request a Pickup <ArrowRight size={19} />
          </Link>
        </motion.div>
      </section>

    </main>
  );
}
