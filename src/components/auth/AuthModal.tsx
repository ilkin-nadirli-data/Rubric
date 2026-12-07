"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, ShieldCheck, Sparkles, UserPlus, X } from "lucide-react";
import { useAuthProgress } from "@/context/AuthProgressContext";
import { cn } from "@/lib/utils";

export function AuthModal() {
  const {
    isAuthModalOpen,
    authModalInitialTab,
    closeAuthModal,
    signIn,
    signUp,
    signInDemo,
  } = useAuthProgress();

  const [tab, setTab] = useState<"signin" | "signup">(authModalInitialTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTab(authModalInitialTab);
    setError(null);
  }, [authModalInitialTab, isAuthModalOpen]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result =
        tab === "signup"
          ? await signUp({ name, email, password })
          : await signIn({ email, password });

      if (!result.ok) {
        setError(result.error || "Authentication failed.");
      } else {
        setName("");
        setEmail("");
        setPassword("");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setIsSubmitting(true);
    try {
      await signInDemo();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-[10010] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="fixed inset-0 bg-[#171C15]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#C5D0BC] bg-[#F7F9F5] p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1F261C] bg-[#171C15] text-[#93AB7E]">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#171C15]">
                    {tab === "signup" ? "Create Your Account" : "Welcome Back"}
                  </h2>
                  <p className="text-xs text-[#5C6657]">
                    Save your 0–100 scores and unlock Python badges
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAuthModal}
                className="rounded-lg p-1.5 text-[#5C6657] transition-colors hover:bg-[#DCE4D4] hover:text-[#171C15]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#C5D0BC] bg-[#DCE4D4] p-1">
              <button
                type="button"
                onClick={() => {
                  setTab("signin");
                  setError(null);
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-semibold transition-all",
                  tab === "signin"
                    ? "bg-[#171C15] text-[#F5F7F2] shadow-sm"
                    : "text-[#424D3D] hover:text-[#171C15]"
                )}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("signup");
                  setError(null);
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-semibold transition-all",
                  tab === "signup"
                    ? "bg-[#171C15] text-[#F5F7F2] shadow-sm"
                    : "text-[#424D3D] hover:text-[#171C15]"
                )}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {tab === "signup" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#273024]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-[#C5D0BC] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171C15] placeholder:text-[#5C6657]/70 focus:border-[#7F996A] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#273024]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#C5D0BC] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171C15] placeholder:text-[#5C6657]/70 focus:border-[#7F996A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#273024]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#C5D0BC] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171C15] placeholder:text-[#5C6657]/70 focus:border-[#7F996A] focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-[#B5544B]/40 bg-[#FBEAE8] px-3.5 py-2.5 text-xs font-medium text-[#7D2E27]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#171C15] py-3 text-sm font-semibold text-[#F5F7F2] shadow-emerald-glow transition-all hover:bg-[#1F261C] disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {tab === "signup" ? "Create Free Account" : "Sign In"}
                </span>
              </button>
            </form>

            {/* Instant Demo Account Option */}
            <div className="mt-4 border-t border-[#C5D0BC] pt-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDemoLogin}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#7F996A]/55 bg-[#DCE4D4] py-2.5 text-xs font-semibold text-[#171C15] transition-colors hover:border-[#7F996A] hover:bg-[#D1DCC7]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#4A603A]" />
                <span>Continue with 1-Click Demo Account</span>
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#5C6657]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#5A7347]" />
                <span>
                  Any progress answered before signing in is automatically merged!
                </span>
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
