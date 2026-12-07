"use client";

// Demo mode in the browser: which product the demo shows (alpha or beta). The root layout reads the `wh-demo-mode`
// cookie and passes it to <DemoModeProvider>; switching sets the cookie and refreshes, so server pages rebuild too.
// The same pattern as signing in as someone else in the staff area (useSignInAs in staff/Shell.tsx).
import { useRouter } from "next/navigation";
import { createContext, useContext, useState, useTransition, type ReactNode } from "react";
import { alphaHides, type AlphaKey } from "@/data/alphaScope";
import { DEMO_MODE_COOKIE, DEFAULT_DEMO_MODE, type DemoMode } from "@/lib/demoModeCore";

const Ctx = createContext<{ mode: DemoMode; set: (m: DemoMode) => void }>({ mode: DEFAULT_DEMO_MODE, set: () => {} });

export function DemoModeProvider({ mode: initial, children }: { mode: DemoMode; children: ReactNode }) {
  const [mode, setMode] = useState(initial);
  // Follow the server when it changes (another tab switched, then this one refreshed).
  const [seen, setSeen] = useState(initial);
  if (initial !== seen) { setSeen(initial); setMode(initial); }
  return <Ctx.Provider value={{ mode, set: setMode }}>{children}</Ctx.Provider>;
}

/** The demo mode, and a way to switch it (sets the cookie, then refreshes the page from the server). */
export function useDemoMode() {
  const { mode, set } = useContext(Ctx);
  const router = useRouter();
  const [pending, start] = useTransition();
  return {
    mode,
    alpha: mode === "alpha",
    pending,
    setMode: (m: DemoMode) => {
      if (m === mode) return;
      document.cookie = `${DEMO_MODE_COOKIE}=${m}; path=/; max-age=31536000; samesite=lax`;
      set(m);
      start(() => router.refresh());
    },
  };
}

/** True when `feature` (a key in src/data/alphaScope.ts) is hidden in the current mode. */
export function useHidden(feature: AlphaKey) {
  return useContext(Ctx).mode === "alpha" && alphaHides(feature);
}

/** Renders its children in beta only. `feature` names the entry in src/data/alphaScope.ts that hides it. */
export function BetaOnly({ feature, children }: { feature: AlphaKey; children: ReactNode }) {
  return useHidden(feature) ? null : <>{children}</>;
}

/** Renders its children in alpha only: the simpler thing shown in place of what `feature` hides or simplifies. */
export function AlphaOnly({ feature, children }: { feature: AlphaKey; children: ReactNode }) {
  void feature;
  return useContext(Ctx).mode === "alpha" ? <>{children}</> : null;
}
