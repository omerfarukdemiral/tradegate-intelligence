"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  company: string | null;
  plan: "kesif" | "operasyon" | "kurumsal";
  trialEndsAt: string | null;
  onboardingDone: boolean;
  subscriptionStatus:
    | "trialing"
    | "active"
    | "past_due"
    | "cancelled"
    | null;
  // Company profile
  sector: string | null;
  hsCode: string | null;
  companySize: string | null;
  exportExperience: string | null;
  annualRevenue: string | null;
  primaryProducts: string | null;
  targetRegions: string | null;
  profileCompleted: boolean;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [, startTransition] = useTransition();

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        return data.user as UserProfile | null;
      }
    } catch {
      // ignore
    }
    return null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const u = await fetchUser();
      if (!cancelled) {
        startTransition(() => {
          setUser(u);
          setLoading(false);
        });
      }
    }
    init();
    return () => { cancelled = true; };
  }, [fetchUser, startTransition]);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }, [router]);

  const refreshProfile = useCallback(async () => {
    const u = await fetchUser();
    if (u) setUser(u);
  }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
