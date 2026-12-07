// Demo mode on the server (Server Components only). Client code uses useDemoMode() from
// src/components/demo/DemoMode.tsx; both read the `wh-demo-mode` cookie (default beta).
import { cookies } from "next/headers";
import { createElement, type ReactElement } from "react";
import { ComingInBeta } from "@/components/demo/ComingInBeta";
import { alphaHides, type AlphaKey } from "@/data/alphaScope";
import { DEMO_MODE_COOKIE, parseDemoMode, type DemoMode } from "./demoModeCore";

export { DEMO_MODE_COOKIE, DEFAULT_DEMO_MODE, parseDemoMode, type DemoMode } from "./demoModeCore";

/** The demo mode for this request. */
export async function getDemoMode(): Promise<DemoMode> {
  return parseDemoMode((await cookies()).get(DEMO_MODE_COOKIE)?.value);
}

/** True when the page is showing the alpha. */
export async function isAlpha(): Promise<boolean> {
  return (await getDemoMode()) === "alpha";
}

/**
 * For a page that disappears in alpha. In alpha it returns a short "Coming in beta" page (with a link back) to render
 * instead; in beta it returns null and the page carries on:
 *   const gate = await betaOnlyRoute("staff.automations"); if (gate) return gate;
 */
export async function betaOnlyRoute(key: AlphaKey, opts: { back?: string; backLabel?: string; variant?: "staff" | "site" | "bare" } = {}): Promise<ReactElement | null> {
  if (!(await isAlpha()) || !alphaHides(key)) return null;
  return createElement(ComingInBeta, { feature: key, ...opts });
}
