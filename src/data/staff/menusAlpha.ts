// Menus in alpha (the demo control; see src/data/alphaScope.ts). The board is the same data as beta: cycle menus,
// templates and the weekly checks the cycle raises (tags, holidays, a cycle dish a holiday displaces, holiday hours)
// all stay. What alpha leaves out: booking a meal (seats, seatings, waitlists, guests per apartment on holiday and
// theme menus), and anything Kinlight reads in, since menus come in through the Kinlight team at onboarding (no
// "nothing to upload", no question about a line of the chef's text). Server Components only.
import type { MenuBoard } from "./menus";

export function alphaMenuBoard(w: MenuBoard): MenuBoard {
  const coming = w.coming.map((c) => ({
    ...c,
    checks: c.checks.filter((x) => x.kind !== "unsure"),
    plan: c.plan.map((p) => ({ ...p, line: p.line.replace(/: nothing to upload$/, "") })),
  }));
  // "Next week" on each restaurant's line counts the checks that are left.
  const nextStatus = Object.fromEntries(Object.entries(w.nextStatus).map(([k, st]) => {
    if (st.tone === "info") return [k, st];
    const n = coming[0]?.checks.filter((x) => x.venue === k && x.kind !== "holiday").length ?? 0;
    return [k, n ? { label: `${n} to check`, tone: "warn" as const, checks: n } : { label: "Ready", tone: "good" as const, checks: 0 }];
  }));
  return { ...w, holidays: w.holidays.map((h) => ({ ...h, booking: undefined })), coming, nextStatus };
}
