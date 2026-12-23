
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bot,
  Sparkles,
  MessageCircle,
  Recycle,
  ArrowRight,
} from "lucide-react";

export default function AISection() {
  return (
    <section className="overflow-hidden bg-slate-950 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-700 px-7 py-14 sm:px-12 lg:px-16"
        >
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-purple-400/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />

          <div className="relative grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white">
                <Sparkles size={16} />
                AI-Powered Assistance
              </div>

              <h2 className="mb-6 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                Meet Your Smart Recycling Assistant
              </h2>

              <p className="mb-8 max-w-xl leading-8 text-indigo-100">
                Get intelligent guidance about waste categories, recycling
                methods, accepted materials and sustainable living with
                EcoNexa&apos;s AI assistant.
              </p>

              <Link
                href="/services"
                className="inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 font-bold text-indigo-700 transition hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-950/40"
              >
                Explore EcoNexa
                <ArrowRight size={19} />
              </Link>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-xl"
              >
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <Bot size={30} />
                  </div>

                  <div>
                    <h3 className="font-bold text-white">
                      EcoNexa AI Assistant
                    </h3>
                    <p className="text-sm text-indigo-200">
                      Smart recycling guidance
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl rounded-tl-none bg-white/15 p-4 text-sm leading-6 text-white">
                    Hello! How can I help you recycle smarter today?
                  </div>

                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-none bg-white p-4 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    How should I dispose of plastic bottles?
                  </div>

                  <div className="rounded-2xl rounded-tl-none bg-white/15 p-4 text-sm leading-6 text-white">
                    Clean and separate plastic bottles before sending them
                    for recycling.
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-indigo-100">
                  <MessageCircle size={19} />
                  <span className="text-sm">Ask about recycling...</span>
                  <Sparkles className="ml-auto" size={18} />
                </div>
              </motion.div>

              <div className="absolute -right-5 -top-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-400 text-green-950 shadow-xl dark:text-green-100">
                <Recycle size={28} />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
