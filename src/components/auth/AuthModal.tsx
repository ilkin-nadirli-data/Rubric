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
            className="fixed inset-0 bg-[#16211B]/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#D6DFD2] bg-[#F8FAF7] p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#198754]/25 bg-[#DCE7DC] text-[#198754]">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#16211B]">
                    {tab === "signup" ? "Create Your Account" : "Welcome Back"}
                  </h2>
                  <p className="text-xs text-[#4F5E55]">
                    Save your 0–100 scores and unlock Python badges
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAuthModal}
                className="rounded-lg p-1.5 text-[#4F5E55] transition-colors hover:bg-[#E3ECE2] hover:text-[#16211B]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#D6DFD2] bg-[#E8EEE5] p-1">
              <button
                type="button"
                onClick={() => {
                  setTab("signin");
                  setError(null);
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-semibold transition-all",
                  tab === "signin"
                    ? "bg-[#198754] text-[#F8FAF7] shadow-sm"
                    : "text-[#4F5E55] hover:text-[#16211B]"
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
                    ? "bg-[#198754] text-[#F8FAF7] shadow-sm"
                    : "text-[#4F5E55] hover:text-[#16211B]"
                )}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {tab === "signup" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#183326]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-[#D6DFD2] bg-[#F2F5F0] px-3.5 py-2.5 text-sm text-[#16211B] placeholder:text-[#4F5E55]/75 focus:border-[#198754] focus:bg-[#F5F8F3] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#183326]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#D6DFD2] bg-[#F2F5F0] px-3.5 py-2.5 text-sm text-[#16211B] placeholder:text-[#4F5E55]/75 focus:border-[#198754] focus:bg-[#F5F8F3] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#183326]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#D6DFD2] bg-[#F2F5F0] px-3.5 py-2.5 text-sm text-[#16211B] placeholder:text-[#4F5E55]/75 focus:border-[#198754] focus:bg-[#F5F8F3] focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-[#C75C52]/35 bg-[#F7EAE8] px-3.5 py-2.5 text-xs font-medium text-[#8F2D24]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#198754] py-3 text-sm font-semibold text-[#F8FAF7] shadow-emerald-glow transition-all hover:bg-[#157347] disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {tab === "signup" ? "Create Free Account" : "Sign In"}
                </span>
              </button>
            </form>

            {/* Instant Demo Account Option */}
            <div className="mt-4 border-t border-[#D6DFD2] pt-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDemoLogin}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#C6D4C4] bg-[#DCE7DC] py-2.5 text-xs font-semibold text-[#183326] transition-colors hover:border-[#198754]/50 hover:bg-[#D0DFD0]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#198754]" />
                <span>Continue with 1-Click Demo Account</span>
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#4F5E55]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#198754]" />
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
