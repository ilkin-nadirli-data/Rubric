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
            className="fixed inset-0 bg-[#141816]/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[#E2E7DF] bg-[#FFFFFF] p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1A8F5C]/25 bg-[#DDF0E4] text-[#1A8F5C]">
                  <UserPlus className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#141816]">
                    {tab === "signup" ? "Create Your Account" : "Welcome Back"}
                  </h2>
                  <p className="text-xs text-[#647068]">
                    Save your 0–100 scores and unlock Python badges
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAuthModal}
                className="rounded-lg p-1.5 text-[#647068] transition-colors hover:bg-[#F8FAF6] hover:text-[#141816]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#E2E7DF] bg-[#F8FAF6] p-1">
              <button
                type="button"
                onClick={() => {
                  setTab("signin");
                  setError(null);
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-semibold transition-all",
                  tab === "signin"
                    ? "bg-[#1A8F5C] text-[#FFFFFF] shadow-sm"
                    : "text-[#647068] hover:text-[#141816]"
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
                    ? "bg-[#1A8F5C] text-[#FFFFFF] shadow-sm"
                    : "text-[#647068] hover:text-[#141816]"
                )}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {tab === "signup" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#1D231F]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl border border-[#CFD8CA] bg-[#F8FAF6] px-3.5 py-2.5 text-sm text-[#141816] placeholder:text-[#647068]/70 focus:border-[#1A8F5C] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#1D231F]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#CFD8CA] bg-[#F8FAF6] px-3.5 py-2.5 text-sm text-[#141816] placeholder:text-[#647068]/70 focus:border-[#1A8F5C] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#1D231F]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#CFD8CA] bg-[#F8FAF6] px-3.5 py-2.5 text-sm text-[#141816] placeholder:text-[#647068]/70 focus:border-[#1A8F5C] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-[#D9534F]/35 bg-[#FDF3F2] px-3.5 py-2.5 text-xs font-medium text-[#B42318]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A8F5C] py-3 text-sm font-semibold text-[#FFFFFF] shadow-emerald-glow transition-all hover:bg-[#137A4E] disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {tab === "signup" ? "Create Free Account" : "Sign In"}
                </span>
              </button>
            </form>

            {/* Instant Demo Account Option */}
            <div className="mt-4 border-t border-[#E2E7DF] pt-4">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDemoLogin}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#141816] bg-[#141816] py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D231F]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#38C184]" />
                <span>Continue with 1-Click Demo Account</span>
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#647068]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1A8F5C]" />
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
