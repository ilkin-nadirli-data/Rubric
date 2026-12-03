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
  writeStoredAccounts,
} from "@/lib/progressStorage";

interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface AuthProgressContextValue {
  user: PublicUser | null;
  isHydrated: boolean;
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
  const [progress, setProgress] = useState<ProgressMap>({});
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState<
    "signin" | "signup"
  >("signin");

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const localUser = readActiveLocalUser();
      if (localUser) {
        if (!active) return;
        setUser(localUser);
        setProgress(readProgressMap(localUser.id));
        setIsHydrated(true);
        return;
      }

      // Check signed HTTP-only cookie if local storage session wasn't set
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = (await res.json()) as { user?: PublicUser | null };
          if (data?.user && active) {
            writeActiveLocalUser(data.user);
            setUser(data.user);
            setProgress(readProgressMap(data.user.id));
            setIsHydrated(true);
            return;
          }
        }
      } catch {
        // Fallback to guest
      }

      if (active) {
        setProgress(readProgressMap(null));
        setIsHydrated(true);
      }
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
        return { ok: false, error: "Please enter your name (at least 2 characters)." };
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
      };

      writeActiveLocalUser(publicUser);
      const mergedProgress = mergeGuestProgressIntoUser(id);
      setUser(publicUser);
      setProgress(mergedProgress);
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
      };

      writeActiveLocalUser(publicUser);
      const mergedProgress = mergeGuestProgressIntoUser(found.id);
      setUser(publicUser);
      setProgress(mergedProgress);
      await syncServerSessionCookie(publicUser);
      setIsAuthModalOpen(false);

      return { ok: true };
    },
    []
  );

  const signInDemo = useCallback(async (): Promise<AuthActionResult> => {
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
    };

    writeActiveLocalUser(publicUser);
    const mergedProgress = mergeGuestProgressIntoUser(demoAccount.id);
    setUser(publicUser);
    setProgress(mergedProgress);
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
      questionId,
      answer,
      result,
    }: {
      questionId: string;
      answer: string;
      result: EvaluationResult;
    }) => {
      const updated = recordQuestionAttempt({
        userId: user?.id ?? null,
        questionId,
        answer,
        result,
      });
      setProgress(updated);
    },
    [user?.id]
  );

  const value = useMemo<AuthProgressContextValue>(
    () => ({
      user,
      isHydrated,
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
