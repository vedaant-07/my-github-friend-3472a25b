import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "member" | "owner";
export type Plan = "free" | "pro" | "premium" | "quarterly" | "annual";

export interface Profile {
  name: string;
  role: Role;
  dob?: string;
  city?: string;
  goal?: "weight_loss" | "muscle_gain" | "strength" | "general";
  level?: "beginner" | "intermediate" | "advanced";
  gymCode?: string;
  gymName?: string;
  plan: Plan;
  // owner-only
  ownerGymName?: string;
  ownerGymCode?: string;
}

export interface QuotaState {
  date: string; // YYYY-MM-DD
  used: number;
}

interface Store {
  ready: boolean;
  profile: Profile | null;
  setProfile: (p: Profile | null) => void;
  quota: QuotaState;
  consumeAiQuestion: () => boolean; // returns true if allowed
  freeLimit: number;
  remainingQuestions: number;
}

const KEY = "se7enfits.v1";
const QKEY = "se7enfits.quota.v1";

const Ctx = createContext<Store | null>(null);

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function Se7enProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [quota, setQuota] = useState<QuotaState>({ date: today(), used: 0 });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setProfileState(JSON.parse(raw));
      const q = localStorage.getItem(QKEY);
      if (q) {
        const parsed: QuotaState = JSON.parse(q);
        if (parsed.date === today()) setQuota(parsed);
      }
    } catch {}
    setReady(true);
  }, []);

  const setProfile = (p: Profile | null) => {
    setProfileState(p);
    try {
      if (p) localStorage.setItem(KEY, JSON.stringify(p));
      else localStorage.removeItem(KEY);
    } catch {}
  };

  const freeLimit = 3;
  const isPaid = profile?.plan && profile.plan !== "free";
  const remainingQuestions = isPaid ? 9999 : Math.max(0, freeLimit - (quota.date === today() ? quota.used : 0));

  const consumeAiQuestion = () => {
    if (isPaid) return true;
    const t = today();
    const current = quota.date === t ? quota.used : 0;
    if (current >= freeLimit) return false;
    const next = { date: t, used: current + 1 };
    setQuota(next);
    try { localStorage.setItem(QKEY, JSON.stringify(next)); } catch {}
    return true;
  };

  return (
    <Ctx.Provider value={{ ready, profile, setProfile, quota, consumeAiQuestion, freeLimit, remainingQuestions }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSe7en() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSe7en must be used inside Se7enProvider");
  return c;
}
