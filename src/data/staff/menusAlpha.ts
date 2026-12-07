// Menus in alpha (the demo control; see src/data/alphaScope.ts). The board is the same data as beta, read the alpha
// way: each restaurant has a plain weekly menu the kitchen fills in (no cycle menus, so no cycle wording and none of
// the checks Kinlight raises from reading an uploaded menu), and holiday and theme menus are specials with no seats,
// seatings, waitlists or guests to book. Server Components only.
import { dayName, fromIso } from "@/lib/clock";
import type { MenuBoard } from "./menus";

const WEEKLY = "Weekly menu, filled in by the kitchen";

export function alphaMenuBoard(w: MenuBoard): MenuBoard {
  const weekly = new Set(w.venues.filter((v) => v.template === "cycle").map((v) => v.venue.key));
  const holidays = w.holidays.map((h) => ({ ...h, booking: undefined }));
  return {
    ...w,
    venues: w.venues.map((v) => ({
      ...v,
      // Tags as the kitchen typed them: nothing held back for a check that alpha doesn't raise.
      holds: [],
      ...(weekly.has(v.venue.key) ? { line: "Weekly menu · filled in by the kitchen", carry: "The kitchen fills in each week: meal periods, courses and specials" } : {}),
    })),
    holidays,
    // Coming up: only the holidays that replace a day. Later weeks show only when a holiday falls in them.
    coming: w.coming
      .map((c) => ({
        ...c,
        checks: c.checks.filter((x) => x.kind === "holiday"),
        plan: c.plan.map((p) => {
          if (!weekly.has(p.venue)) return p;
          const hol = holidays.find((h) => h.venue === p.venue && c.dates.includes(h.date));
          return { ...p, line: hol ? `${WEEKLY}; ${hol.name} on ${dayName(fromIso(hol.date))}` : WEEKLY };
        }),
      }))
      .filter((c, i) => i === 0 || c.checks.length > 0),
    nextStatus: Object.fromEntries(Object.entries(w.nextStatus).map(([k, st]) => [k, st.tone === "info" ? st : { label: "Ready", tone: "good" as const, checks: 0 }])),
  };
}
