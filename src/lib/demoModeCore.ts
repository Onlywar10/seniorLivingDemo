// Demo mode: which product the demo shows. "beta" is the full demo; "alpha" is cut down to what the alpha ships.
// Not to be confused with the older "alpha" screens in src/data/staff/alpha.ts and src/components/staff/alpha/*,
// which are ordinary (beta) screens that happen to carry that name.
// Shared by server and client code: no server-only imports here (those live in ./demoMode.ts).

export type DemoMode = "alpha" | "beta";
export const DEMO_MODE_COOKIE = "wh-demo-mode";
export const DEFAULT_DEMO_MODE: DemoMode = "beta";
export const parseDemoMode = (v: string | null | undefined): DemoMode => (v === "alpha" ? "alpha" : DEFAULT_DEMO_MODE);
