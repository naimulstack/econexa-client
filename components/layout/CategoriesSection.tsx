
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Recycle, ArrowRight, LoaderCircle } from "lucide-react";
import SectionHeading from "./SectionHeading";

interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  pricePerKg?: number;
  isActive?: boolean;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CategoriesSection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch(`${API_URL}/categories`);

        if (!response.ok) {
          throw new Error("Could not load categories.");
        }

        const result = await response.json();
        const data = Array.isArray(result)
          ? result
          : result.data || result.categories || [];

        setCategories(
          data
            .filter((item: Category) => item.isActive !== false)
            .slice(0, 6)
        );
      } catch {
        setError("Unable to load categories. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchCategories();
  }, []);

  return (
    <section className="bg-white py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Waste Categories"
          title="Explore Waste Categories"
          description="Discover different types of waste and learn how to manage them responsibly."
        />

        {loading ? (
          <div className="flex justify-center py-12">
            <LoaderCircle className="animate-spin text-green-600" size={32} />
          </div>
        ) : error ? (
          <p className="py-10 text-center text-red-500">{error}</p>
        ) : categories.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            No active categories available.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <motion.article
                key={category._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -7 }}
                className="group overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800"
              >
                <div className="relative h-52 bg-green-50 dark:bg-slate-800">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-green-600">
                      <Recycle size={50} />
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#14532D] dark:text-white">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {category.description || "Explore this waste category."}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                      {category.pricePerKg != null
                        ? `৳${category.pricePerKg} / kg`
                        : "View details"}
                    </span>

                    <Link
                      href="/categories"
                      className="flex items-center gap-1 text-sm font-semibold text-green-700 dark:text-green-400"
                    >
                      Explore <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            View All Categories <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
