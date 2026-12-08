"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { EvaluationResult } from "@/types/rubric";
import {
  hashPassword,
  mergeGuestProgressIntoUser,
  ProgressMap,
  PublicUser,
  readActiveLocalUser,
  readProgressMap,
  readStoredAccounts,
  recordQuestionAttempt,
  UserAccount,
  writeActiveLocalUser,
  writeProgressMap,
  writeStoredAccounts,
} from "@/lib/progressStorage";

interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface AuthProgressContextValue {
  user: PublicUser | null;
  isHydrated: boolean;
  isSupabaseBacked: boolean;
  progress: ProgressMap;
  isAuthModalOpen: boolean;
  authModalInitialTab: "signin" | "signup";
  openAuthModal: (tab?: "signin" | "signup") => void;
  closeAuthModal: () => void;
  signUp: (params: {
    name: string;
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  signIn: (params: {
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  signInDemo: () => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  saveEvaluation: (params: {
    moduleSlug?: string;
    questionId: string;
    answer: string;
    result: EvaluationResult;
  }) => void;
}

const AuthProgressContext = createContext<AuthProgressContextValue | undefined>(
  undefined
);

async function syncServerSessionCookie(user: PublicUser | null): Promise<void> {
  try {
    if (user) {
      await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
    } else {
      await fetch("/api/auth/session", { method: "DELETE" });
    }
  } catch {
    // Non-blocking cookie sync
  }
}

export function AuthProgressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isSupabaseBacked, setIsSupabaseBacked] = useState(false);
  const [progress, setProgress] = useState<ProgressMap>({});
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState<
    "signin" | "signup"
  >("signin");

  useEffect(() => {
    let active = true;

    async function hydrate() {
      let activeUser = readActiveLocalUser();

      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = (await res.json()) as {
            user?: PublicUser | null;
            supabaseConfigured?: boolean;
          };
          if (active && typeof data.supabaseConfigured === "boolean") {
            setIsSupabaseBacked(data.supabaseConfigured);
          }
          if (data?.user && !activeUser) {
            activeUser = data.user;
            writeActiveLocalUser(activeUser);
          }
        }
      } catch {
        // Offline / local fallback
      }

      if (!active) return;

      if (activeUser) {
        setUser(activeUser);
        const localCache = readProgressMap(activeUser.id);
        setProgress(localCache);

        if (activeUser.storageMode === "supabase") {
          try {
            const pRes = await fetch("/api/progress");
            if (pRes.ok) {
              const pData = (await pRes.json()) as {
                configured?: boolean;
                progress?: ProgressMap;
              };
              if (active && pData.configured && pData.progress) {
                writeProgressMap(activeUser.id, pData.progress);
                setProgress(pData.progress);
              }
            }
          } catch {
            // Keep cached local copy if offline
          }
        }
        if (active) setIsHydrated(true);
        return;
      }

      setProgress(readProgressMap(null));
      setIsHydrated(true);
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const openAuthModal = useCallback((tab: "signin" | "signup" = "signin") => {
    setAuthModalInitialTab(tab);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const signUp = useCallback(
    async ({
      name,
      email,
      password,
    }: {
      name: string;
      email: string;
      password: string;
    }): Promise<AuthActionResult> => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();

      if (cleanName.length < 2) {
        return {
          ok: false,
          error: "Please enter your name (at least 2 characters).",
        };
      }
      if (!cleanEmail.includes("@") || cleanEmail.length < 5) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (password.length < 6) {
        return {
          ok: false,
          error: "Password must be at least 6 characters long.",
        };
      }

      // 1. Try Supabase server account creation first if configured
      try {
        const res = await fetch("/api/auth/account", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "signup",
            name: cleanName,
            email: cleanEmail,
            password,
          }),
        });
        const data = (await res.json()) as {
          configured?: boolean;
          storageMode?: "supabase" | "local";
          supabaseReason?: string;
          user?: PublicUser;
          progress?: ProgressMap;
          error?: string;
        };

        if (data.configured) {
          if (!res.ok || !data.user) {
            return {
              ok: false,
              error: data.error || "Could not create account.",
            };
          }

          setIsSupabaseBacked(true);
          writeActiveLocalUser(data.user);
          const { merged, guestEntriesMerged } = mergeGuestProgressIntoUser(
            data.user.id
          );
          setUser(data.user);
          setProgress(merged);

          if (Object.keys(guestEntriesMerged).length > 0) {
            try {
              const syncRes = await fetch("/api/progress", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ bulkGuestMerge: guestEntriesMerged }),
              });
              if (syncRes.ok) {
                const synced = (await syncRes.json()) as {
                  progress?: ProgressMap;
                };
                if (synced.progress) {
                  writeProgressMap(data.user.id, synced.progress);
                  setProgress(synced.progress);
                }
              }
            } catch {
              // Non-fatal
            }
          }

          setIsAuthModalOpen(false);
          return { ok: true };
        }

        if (data.supabaseReason) {
          console.warn(
            "[Rubric Auth] Using local account storage:",
            data.supabaseReason
          );
        }
      } catch (fetchErr) {
        console.warn(
          "[Rubric Auth] Could not reach /api/auth/account, falling back to local storage:",
          fetchErr
        );
      }

      // 2. Seamless Local Storage Fallback when Supabase env vars are not set yet
      const accounts = readStoredAccounts();
      if (accounts.some((acc) => acc.email === cleanEmail)) {
        return {
          ok: false,
          error: "An account with this email already exists. Please sign in.",
        };
      }

      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const salt = `salt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const passwordHash = await hashPassword(password, salt);
      const createdAt = new Date().toISOString();

      const newAccount: UserAccount = {
        id,
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        salt,
        createdAt,
      };

      writeStoredAccounts([...accounts, newAccount]);

      const publicUser: PublicUser = {
        id,
        name: cleanName,
        email: cleanEmail,
        createdAt,
        storageMode: "local",
      };

      writeActiveLocalUser(publicUser);
      const { merged } = mergeGuestProgressIntoUser(id);
      setUser(publicUser);
      setProgress(merged);
      await syncServerSessionCookie(publicUser);
      setIsAuthModalOpen(false);

      return { ok: true };
    },
    []
  );

  const signIn = useCallback(
    async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }): Promise<AuthActionResult> => {
      const cleanEmail = email.trim().toLowerCase();

      // 1. Try Supabase server sign-in first if configured
      try {
        const res = await fetch("/api/auth/account", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "signin",
            email: cleanEmail,
            password,
          }),
        });
        const data = (await res.json()) as {
          configured?: boolean;
          user?: PublicUser;
          progress?: ProgressMap;
          error?: string;
        };

        if (data.configured) {
          if (!res.ok || !data.user) {
            return {
              ok: false,
              error: data.error || "Sign-in failed.",
            };
          }

          setIsSupabaseBacked(true);
          writeActiveLocalUser(data.user);
          writeProgressMap(data.user.id, data.progress ?? {});
          const { merged, guestEntriesMerged } = mergeGuestProgressIntoUser(
            data.user.id
          );
          setUser(data.user);
          setProgress(merged);

          if (Object.keys(guestEntriesMerged).length > 0) {
            try {
              await fetch("/api/progress", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ bulkGuestMerge: guestEntriesMerged }),
              });
            } catch {
              // Non-fatal
            }
          }

          setIsAuthModalOpen(false);
          return { ok: true };
        }
      } catch {
        // Fall through to local fallback
      }

      // 2. Local Fallback
      const accounts = readStoredAccounts();
      const found = accounts.find((acc) => acc.email === cleanEmail);

      if (!found) {
        return {
          ok: false,
          error: "No account found for that email. Sign up or use Demo Account!",
        };
      }

      const candidateHash = await hashPassword(password, found.salt);
      if (candidateHash !== found.passwordHash) {
        return { ok: false, error: "Incorrect password. Please try again." };
      }

      const publicUser: PublicUser = {
        id: found.id,
        name: found.name,
        email: found.email,
        createdAt: found.createdAt,
        isDemo: found.isDemo,
        storageMode: "local",
      };

      writeActiveLocalUser(publicUser);
      const { merged } = mergeGuestProgressIntoUser(found.id);
      setUser(publicUser);
      setProgress(merged);
      await syncServerSessionCookie(publicUser);
      setIsAuthModalOpen(false);

      return { ok: true };
    },
    []
  );

  const signInDemo = useCallback(async (): Promise<AuthActionResult> => {
    try {
      const res = await fetch("/api/auth/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "demo" }),
      });
      const data = (await res.json()) as {
        configured?: boolean;
        user?: PublicUser;
        progress?: ProgressMap;
      };

      if (data.configured && res.ok && data.user) {
        setIsSupabaseBacked(true);
        writeActiveLocalUser(data.user);
        writeProgressMap(data.user.id, data.progress ?? {});
        const { merged } = mergeGuestProgressIntoUser(data.user.id);
        setUser(data.user);
        setProgress(merged);
        setIsAuthModalOpen(false);
        return { ok: true };
      }
    } catch {
      // Fall through to local demo fallback
    }

    const demoEmail = "demo@rubric.dev";
    const accounts = readStoredAccounts();
    let demoAccount = accounts.find((acc) => acc.email === demoEmail);

    if (!demoAccount) {
      const salt = "demo_salt_v2";
      const passwordHash = await hashPassword("rubric-demo", salt);
      demoAccount = {
        id: "demo-python-explorer",
        name: "Demo Explorer",
        email: demoEmail,
        passwordHash,
        salt,
        createdAt: new Date().toISOString(),
        isDemo: true,
      };
      writeStoredAccounts([...accounts, demoAccount]);
    }

    const publicUser: PublicUser = {
      id: demoAccount.id,
      name: demoAccount.name,
      email: demoAccount.email,
      createdAt: demoAccount.createdAt,
      isDemo: true,
      storageMode: "local",
    };

    writeActiveLocalUser(publicUser);
    const { merged } = mergeGuestProgressIntoUser(demoAccount.id);
    setUser(publicUser);
    setProgress(merged);
    await syncServerSessionCookie(publicUser);
    setIsAuthModalOpen(false);

    return { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    writeActiveLocalUser(null);
    setUser(null);
    setProgress(readProgressMap(null));
    await syncServerSessionCookie(null);
  }, []);

  const saveEvaluation = useCallback(
    ({
      moduleSlug,
      questionId,
      answer,
      result,
    }: {
      moduleSlug?: string;
      questionId: string;
      answer: string;
      result: EvaluationResult;
    }) => {
      const { updatedMap } = recordQuestionAttempt({
        userId: user?.id ?? null,
        questionId,
        answer,
        result,
      });
      setProgress(updatedMap);

      // Async sync to Supabase when user session is Supabase-backed
      if (user && user.storageMode === "supabase") {
        void fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            moduleSlug,
            questionId,
            answer,
            result,
          }),
        }).catch(() => {
          // Local copy already persisted
        });
      }
    },
    [user]
  );

  const value = useMemo<AuthProgressContextValue>(
    () => ({
      user,
      isHydrated,
      isSupabaseBacked,
      progress,
      isAuthModalOpen,
      authModalInitialTab,
      openAuthModal,
      closeAuthModal,
      signUp,
      signIn,
      signInDemo,
      signOut,
      saveEvaluation,
    }),
    [
      user,
      isHydrated,
      isSupabaseBacked,
      progress,
      isAuthModalOpen,
      authModalInitialTab,
      openAuthModal,
      closeAuthModal,
      signUp,
      signIn,
      signInDemo,
      signOut,
      saveEvaluation,
    ]
  );

  return (
    <AuthProgressContext.Provider value={value}>
      {children}
    </AuthProgressContext.Provider>
  );
}

export function useAuthProgress(): AuthProgressContextValue {
  const ctx = useContext(AuthProgressContext);
  if (!ctx) {
    throw new Error("useAuthProgress must be used within AuthProgressProvider");
  }
  return ctx;
}
