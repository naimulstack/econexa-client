"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, Send, X } from "lucide-react";

import { sendChatMessage } from "@/lib/api/chat";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "How do I request a pickup?",
  "How do I recycle plastic?",
  "What waste do you collect?",
];

export function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm the EcoNexa assistant. How can I help you recycle smarter today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isTyping, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Show on user-facing pages only — not in the admin/operator portals.
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/operator")) {
    return null;
  }

  const sendMessage = async (raw: string) => {
    const content = raw.trim();
    if (!content || isTyping) return;

    setMessages((prev) => [...prev, { role: "user", content }]);
    setInput("");
    setIsTyping(true);

    try {
      const chat = await sendChatMessage(content);
      setMessages((prev) => [...prev, { role: "assistant", content: chat.reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-5 sm:bottom-5">
      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            role="dialog"
            aria-label="EcoNexa chat assistant"
            className="flex h-[min(520px,calc(100dvh-7rem))] w-[calc(100vw-2rem)] max-w-sm origin-bottom-right flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            {/* Header */}
            <div className="flex items-center gap-3 bg-gradient-to-r from-[#16A34A] to-[#14532D] px-4 py-3.5 text-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Eco Assistant</p>
                <p className="flex items-center gap-1.5 text-xs text-[#DCFCE7]">
                  <span className="h-2 w-2 rounded-full bg-[#4ADE80]" />
                  Online — replies instantly
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-lg p-1.5 transition hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4 dark:bg-slate-950/40"
            >
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={cn(
                    "max-w-[85%] px-3.5 py-2.5 text-sm leading-6 whitespace-pre-wrap",
                    msg.role === "user"
                      ? "ml-auto rounded-2xl rounded-tr-none bg-[#16A34A] text-white"
                      : "rounded-2xl rounded-tl-none bg-[#F0FDF4] text-[#14532D] dark:bg-slate-800 dark:text-slate-100",
                  )}
                >
                  {msg.content}
                </motion.div>
              ))}

              {isTyping && (
                <div
                  aria-label="Assistant is typing"
                  className="flex w-fit items-center gap-1.5 rounded-2xl rounded-tl-none bg-[#F0FDF4] px-4 py-3 dark:bg-slate-800"
                >
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -4, 0] }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay: i * 0.15,
                      }}
                      className="h-2 w-2 rounded-full bg-[#16A34A] dark:bg-[#22C55E]"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Suggested questions */}
            {messages.length === 1 && !isTyping && (
              <div className="flex flex-wrap gap-2 border-t border-[#E2E8F0] bg-white px-4 pt-3 dark:border-slate-700 dark:bg-slate-900">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendMessage(suggestion)}
                    className="rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1.5 text-xs font-medium text-[#14532D] transition hover:bg-[#DCFCE7] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:bg-emerald-950"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about recycling..."
                aria-label="Type your message"
                className="h-10 flex-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#16A34A] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white transition hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button: chat icon opens, X (cross) closes */}
      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open chat assistant"}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.3 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-lg shadow-[#16A34A]/30 transition-colors hover:bg-[#15803D]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? "close" : "open"}
            initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.18 }}
            className="flex"
          >
            {open ? (
              <X className="h-6 w-6" />
            ) : (
              <MessageCircle className="h-6 w-6" />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
