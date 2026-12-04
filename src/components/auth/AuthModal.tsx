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
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-slate-800 bg-[#111827] p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {tab === "signup" ? "Create Your Account" : "Welcome Back"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Save your 0–100 scores and unlock Python badges
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAuthModal}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#162033] hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-[#090D16] p-1">
              <button
                type="button"
                onClick={() => {
                  setTab("signin");
                  setError(null);
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-semibold transition-all",
                  tab === "signin"
                    ? "bg-[#162033] text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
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
                    ? "bg-[#162033] text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                )}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {tab === "signup" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-slate-800 bg-[#090D16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-800 bg-[#090D16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-slate-800 bg-[#090D16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3 text-sm font-semibold text-[#090D16] shadow-emerald-glow transition-all hover:brightness-110 disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {tab === "signup" ? "Create Free Account" : "Sign In"}
                </span>
              </button>
            </form>

            {/* Instant Demo Account Option */}
            <div className="mt-4 border-t border-slate-800 pt-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDemoLogin}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-400/10 py-2.5 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/20 hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                <span>Continue with 1-Click Demo Account</span>
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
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
