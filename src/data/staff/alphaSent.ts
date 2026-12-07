// Alpha (demo control): what Kinlight sent one resident and their family in the last 7 days, as the alpha sends it.
// The alpha sends four things on its own: the Sunday digest to families (with "Your loved one's week" when the resident
// shares), event reminders, alerts (event changes and urgent notices), and each morning's Your week link to the
// resident ("Good morning, June! Here's your day: <link>"). Joining confirmations, the invitation to
// families added at move-in, and STOP replies stay too.
// Beta keeps the full log from automations.ts (sentAbout). Read with src/data/staff/alphaSends.ts.
import { communities, type CommunitySlug } from "@/data/communities";
import { dow, fromIso, hash, nowMinutes, today } from "@/lib/clock";
import { weekToken } from "@/lib/residentLink";
import { ALPHA_SENDS } from "./alphaSends";
import type { LogRow, Status } from "./autoText";
import { sentAbout } from "./automations";
import { getStaffData } from "./index";
import type { ResidentProfile } from "./resident";

const first = (n = "") => n.split(" ")[0];
const DAY = 1440;

/** Names for the alpha-only sends, merged into the automation names on the resident's page. */
export const ALPHA_SENT_NAMES: Record<string, string> = {
  "a-day": "Your week link, each morning",
  "a-digest": "Sunday digest",
  "a-remind": "Event reminder",
  "a-alert": "Alert: urgent notice",
  "a-invite": "Invitation to join",
};

export function alphaSentAbout(slug: CommunitySlug, p: ResidentProfile): LogRow[] {
  const s = getStaffData(slug);
  const c = communities[slug];
  const { record: rec } = p;
  const community = c.site.name;
  const domain = s.brand.domain;
  const fn = first(rec.name);
  const now = nowMinutes();
  const t = today();
  const texts = !rec.lantern && rec.channel !== "Print only" && rec.channel !== "Email";
  const link = `${domain}/w/${weekToken(rec.name)}`;
  const out: LogRow[] = [];
  const statusOf = (id: string, email: boolean): Status => (hash(id) % 5 === 0 ? (email ? "delivered" : "sent") : email ? "opened" : "delivered");
  const add = (r: Omit<LogRow, "status" | "resident"> & { status?: Status }) => {
    if (r.at > now) return;
    out.push({ ...r, resident: rec.name, status: r.status ?? statusOf(r.id, r.ch === "Email") });
  };
  const toRes = { to: rec.name, rel: "Resident", lang: rec.lang };

  // What the log already holds that the alpha sends: joining, reminders (with the Sign up link), changes, STOP.
  // The Sunday "Your week" text is replaced by the daily link below.
  const kept = sentAbout(slug, rec.name).filter((r) => ALPHA_SENDS.has(r.auto) && r.auto !== "n-week" && !r.combined);
  for (const r of kept) out.push(r.alphaText ? { ...r, text: r.alphaText } : r);

  // Each morning's Your week link, to residents who get texts.
  if (texts) for (let d = -6; d <= 0; d++) add({ id: `a-day-${d}`, at: d * DAY + 8 * 60, auto: "a-day", ...toRes, ch: "Text", text: `Good morning, ${fn}! Here’s your day: ${link}` });

  // Event reminders for what they came to this week, when the log has none of its own.
  if (texts && !kept.some((r) => r.auto === "e-remind")) {
    // Not the weekly fitness classes: people come to those without signing up.
    const classes = new Set(p.attended.filter((a) => a.cat === "fitness").map((a) => a.title));
    const came = p.timeline.filter((x) => x.kind === "came" && !classes.has(x.title.replace(/^Came to /, ""))).slice(0, 3);
    for (const x of came) {
      const off = Math.round((fromIso(x.date).getTime() - t.getTime()) / 864e5);
      const what = x.title.replace(/^Came to /, "");
      const trip = /trip|outing|lunch at|dinner at|bus/i.test(what);
      const at = trip ? (off - 1) * DAY + 16 * 60 : off * DAY + 8 * 60 + 30;
      const when = x.when.split(", ").slice(-1)[0];
      add({
        id: `a-remind-${x.id}`, at, auto: "a-remind", ...toRes, ch: "Text",
        text: `Reminder: ${what} is ${trip ? "tomorrow" : "today"} at ${when}${x.detail ? `, ${x.detail}` : ""}. See you there, ${fn}! Can’t make it after all, or want to join something else? ${link}/sign-up`,
      });
    }
  }

  // One urgent notice this week, to everyone who chose them.
  const alertAt = -3 * DAY + 10 * 60 + 15;
  const notice = `${community}: the main entrance is closed until 3:00 pm for repairs. Please use the Courtyard entrance. Questions? Call the front desk at ${s.brand.phone}.`;
  if (texts) add({ id: "a-alert-res", at: alertAt, auto: "a-alert", ...toRes, ch: "Text", text: notice });

  // Families: the Sunday digest (5 pm) and the same notice.
  const sinceSunday = dow(t) * DAY + now - 17 * 60;
  const sunday = sinceSunday < 0 ? -dow(t) * DAY - 7 * DAY : -dow(t) * DAY;
  for (const m of rec.family.filter((m) => m.status === "Joined")) {
    const email = /email/i.test(m.channel);
    const mine = rec.shares && m.access === "Their resident";
    const fam = { to: m.name, rel: `${m.relation} of ${rec.name}`, lang: m.lang };
    add({
      id: `a-digest-${m.name}`, at: sunday + 17 * 60, auto: "a-digest", ...fam, ch: email ? "Email" : "Text",
      subject: email ? `This week at ${community}` : undefined,
      text: email
        ? mine
          ? `${fn}’s week: what ${fn} is signed up for and photos of ${fn} from the week. Then the community’s week: photos, news and what’s coming up.`
          : "Photos and news from the week, and what’s coming up."
        : `This week at ${community}: photos, news and what’s coming up. ${domain}/news`,
    });
    if (/text|sms/i.test(m.channel)) add({ id: `a-alert-${m.name}`, at: alertAt, auto: "a-alert", ...fam, ch: "Text", text: notice });
  }

  // Families added at move-in who haven't joined yet: the invitation, and its one reminder this week.
  for (const m of rec.family.filter((m) => m.status === "Invited")) {
    const email = !/text|sms/i.test(m.channel);
    add({
      id: `a-invite-${m.name}`, at: -(2 + (hash(m.name) % 4)) * DAY + 10 * 60, auto: "a-invite",
      to: m.name, rel: `${m.relation} of ${rec.name}`, lang: m.lang, ch: email ? "Email" : "Text",
      subject: email ? `${community}: news about ${fn}, if you’d like it` : undefined,
      text: `Hi ${first(m.name)}, ${community} added you as ${fn}’s ${m.relation.toLowerCase()}. Join to get the community’s news each Sunday, and alerts, by text or email in your language: ${domain}/stay-connected`,
      status: "delivered",
    });
  }

  return out.sort((a, b) => b.at - a.at);
}

