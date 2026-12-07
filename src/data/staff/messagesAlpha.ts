// Messages in alpha (the demo control; see staff.messages.automatic in src/data/alphaScope.ts). Automations and the
// handling of family replies are beta, so alpha doesn't count "automatic messages" or "replies handled": it counts
// what the alpha sends — posts, the weekly digest, event reminders and alerts — and lists their delivery problems and
// opt-outs. The sample problems come from the same log as beta; ones raised by a beta message (a personal invite, the
// morning menu) are told as the digest, a reminder or an alert instead. Server Components only.
import type { CommunitySlug } from "@/data/communities";
import { automationLog, automationNames, automationProblems, type Problem } from "./automations";
import { getStaffData } from "./index";
import type { StaffRole } from "./shared";

/** The automatic messages alpha sends, and what to call them. */
const ALPHA_AUTOS: Record<string, string> = { "e-remind": "Event reminder", "e-change": "Change to an event", "x-urgent": "Alert" };

/** Delivery problems and opt-outs, as the alpha tells them: each one is about a post, the digest, a reminder or an alert. */
export function alphaProblems(slug: CommunitySlug, as: StaffRole, mine: boolean): Problem[] {
  const names = automationNames(slug);
  return automationProblems(slug)
    .filter((p) => p.kind !== "reply" && (!mine || p.owner === as))
    .map((p) => {
      const was = p.auto ? names[p.auto] : undefined;
      if (!was || (p.auto && ALPHA_AUTOS[p.auto])) return p;
      const now = p.kind === "bounced" ? "Sunday digest" : "Event reminder";
      return { ...p, detail: p.detail.replace(`“${was}”`, `“${now}”`) };
    });
}

export interface SentPart { label: string; n: number; note: string }
export interface MessagesSent { total: number; deliveredPct: number; failed: number; optedOut: number; parts: SentPart[] }

/** "This week: 1,034 messages sent · 99% delivered · 4 failed · 2 opted out", with what they were. */
export function messagesSent(slug: CommunitySlug, problems: Problem[], as: StaffRole = "manager"): MessagesSent {
  const s = getStaffData(slug);
  const week = s.sends.filter((x) => x.mins <= 7 * 24 * 60);
  const digest = week.filter((x) => /digest/i.test(x.channels));
  const posts = week.filter((x) => !/digest/i.test(x.channels));
  const rows = automationLog(slug, as);
  const reminders = rows.filter((r) => r.auto === "e-remind" || r.auto === "e-change");
  const alerts = rows.filter((r) => r.auto === "x-urgent");
  const sum = (xs: { sent: number }[]) => xs.reduce((n, x) => n + x.sent, 0);
  const got = (xs: { delivered: number }[]) => xs.reduce((n, x) => n + x.delivered, 0);
  const ok = (xs: typeof rows) => xs.filter((r) => r.status !== "failed" && r.status !== "sent").length;
  const parts: SentPart[] = [
    { label: "Posts", n: sum(posts), note: `${posts.length} ${posts.length === 1 ? "post" : "posts"}, by text and email` },
    { label: "Weekly digest", n: sum(digest), note: digest.length ? "Sunday’s email, in each family’s language" : "Goes out on Sunday" },
    { label: "Event reminders", n: reminders.length, note: "To residents signed up, and changes to their events" },
    { label: "Alerts", n: alerts.length, note: alerts.length ? "Urgent notices: weather, closures" : "None this week" },
  ];
  const total = parts.reduce((n, p) => n + p.n, 0);
  const delivered = got(posts) + got(digest) + ok(reminders) + ok(alerts);
  return {
    total,
    deliveredPct: total ? Math.min(100, Math.floor((delivered / total) * 100)) : 100,
    failed: problems.filter((p) => p.kind === "failed" || p.kind === "bounced").length,
    optedOut: problems.filter((p) => p.kind === "opted-out").length,
    parts,
  };
}
