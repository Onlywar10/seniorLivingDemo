// Staff back end: the types and helpers every community's staff data shares.
// Each community's operational records live in ./<slug>.ts; read them through getStaffData(slug) in ./index.ts.
// Times are stored as offsets from now / today so the screens always read as current.
import { addDays, dayShort, fmtTime, hash, iso, nowMinutes, today, MONTHS } from "@/lib/clock";
import { isCommunity, type CommunitySlug } from "@/lib/sites";
import type { Cat } from "@/data/shared";

/* ------------------------------------------------------------ community selection */

/** The community the staff screens show, or "all" for the Wrenhaven-wide overview. */
export type StaffScope = CommunitySlug | "all";
export const STAFF_COOKIE = "wh-staff-community";
export const DEFAULT_STAFF_COMMUNITY: CommunitySlug = "alder-bend";
export const parseStaffScope = (v: string | null | undefined): StaffScope => (v === "all" ? "all" : isCommunity(v) ? v : DEFAULT_STAFF_COMMUNITY);

/* ------------------------------------------------------------ who is signed in */

/**
 * Who is using the workspace, by what they do. The same five exist in every community, so the choice survives a
 * change of community. Kept in a cookie so server pages can build each person's own view.
 * - events: the activities director (Nora at Alder Bend), preset Approver
 * - sales: community relations (Priya). Hidden in the alpha: Kinlight doesn't do sales. Tour numbers, apartment
 *   availability and the waitlist belong to the front desk; the role stays in the types so it can come back.
 * - manager: the executive director (Renata), preset Administrator
 * - kitchen: the culinary director (Rafael), preset Kitchen
 * - desk: the front desk (Bea), preset Poster
 * - fitness: the fitness director (Devin at Alder Bend, Kara at Kestrel Point), preset Poster. A member of the
 *   activities team: their posts with resident photos go to the activities director to approve, and anything of
 *   theirs that runs late goes to the activities director, not the executive director.
 * - caregiver: a care partner (Kenji at Alder Bend), preset Caregiver. Only when "Who looks after whom" is on in
 *   Settings: Today (their residents' asks, quick attendance) and People (their residents). Nothing clinical.
 */
export type StaffRole = "events" | "fitness" | "sales" | "manager" | "kitchen" | "desk" | "caregiver" | "lantern";
export const STAFF_ROLES: StaffRole[] = ["events", "fitness", "desk", "kitchen", "manager", "caregiver", "lantern"];

/**
 * Who each person answers to: where their posts go to be approved and where anything of theirs that runs late is
 * also shown. The fitness director works in the activities team; everyone else reports to the executive director.
 */
export const reportsTo: Record<StaffRole, StaffRole | null> = { fitness: "events", events: "manager", desk: "manager", kitchen: "manager", sales: "manager", caregiver: "manager", lantern: "manager", manager: null };
export const AS_COOKIE = "wh-staff-as";
export const parseAs = (v: string | null | undefined): StaffRole => (STAFF_ROLES.includes(v as StaffRole) ? (v as StaffRole) : "events");

/** "Who looks after whom" (Settings): the administrator's on/off switch, and residents placed in an area by hand. */
export const AREAS_COOKIE = "wh-staff-areas";
export const ASSIGN_COOKIE = "wh-staff-assign";

/** The workspace sections, in menu order. */
export type Section = "today" | "post" | "messages" | "automations" | "calendar" | "menus" | "newsletter" | "website" | "people" | "feedback" | "surveys" | "prospects" | "tours" | "reports" | "settings";
export const SECTIONS: Section[] = ["today", "post", "messages", "automations", "calendar", "menus", "newsletter", "website", "people", "feedback", "surveys", "prospects", "tours", "reports", "settings"];

/**
 * What each preset role may do in each section (the spec's Roles table). A section that's missing isn't shown.
 * "full" is everything; any other value is the part of the section that role sees, in plain words.
 * Automations: the administrator sees every one; area owners see their own ("assigned": events and activities,
 * dining, sales and tours, Lantern). Everyone else doesn't see the section.
 */
export type Access = "full" | "assigned" | "view" | "announcements" | "own-pages" | "dining-page" | "apartments" | "suggestions" | "community" | "prospect-numbers" | "my-residents" | "dining-requests";
export const accessFor: Record<StaffRole, Partial<Record<Section, Access>>> = {
  // Front desk: visits, dining requests, their own pages, and Apartments: availability by floor plan, the waitlist and
  // the number of tours (no inquiries or prospects: Kinlight doesn't do sales in the alpha). People too: the
  // desk knows the families, and checks who joins one.
  desk: { today: "full", messages: "assigned", automations: "assigned", post: "full", calendar: "full", menus: "dining-requests", website: "own-pages", people: "full", feedback: "suggestions", prospects: "full", tours: "full" },
  // Poster (fitness): their own classes, posts (resident photos go to the activities director) and the fitness page.
  fitness: { today: "full", messages: "assigned", post: "full", calendar: "full", website: "own-pages", feedback: "suggestions" },
  events: { today: "full", messages: "full", automations: "assigned", post: "full", calendar: "full", menus: "view", newsletter: "full", website: "own-pages", people: "full", feedback: "full", surveys: "full", reports: "community" },
  kitchen: { today: "full", messages: "assigned", automations: "assigned", menus: "full", website: "dining-page", surveys: "assigned", feedback: "full" },
  sales: { today: "full", messages: "assigned", automations: "assigned", post: "announcements", calendar: "view", website: "apartments", prospects: "full", reports: "prospect-numbers" },
  manager: Object.fromEntries(SECTIONS.map((s) => [s, "full"])) as Record<Section, Access>,
  caregiver: { today: "full", messages: "assigned", people: "my-residents" },
  // The Lantern lead: Lantern residents, their families and the Lantern calendar.
  lantern: { today: "full", messages: "assigned", automations: "assigned", calendar: "full", people: "my-residents", surveys: "assigned" },
};
// Surveys are for everyone by default: each person makes and sends their own (a new one is approved once before it
// first sends). The activities director and administrator see every survey; area owners see their area's.
for (const r of Object.keys(accessFor) as StaffRole[]) accessFor[r].surveys ??= "assigned";

export const accessLabel: Record<Access, string> = {
  full: "",
  assigned: "Yours",
  view: "View only",
  announcements: "Announcements only",
  "own-pages": "Your own pages",
  "dining-page": "The dining page",
  apartments: "Apartments and prices",
  suggestions: "Resident suggestions",
  community: "Your community",
  "prospect-numbers": "Prospect numbers",
  "my-residents": "Your residents",
  "dining-requests": "Dining requests",
};
/** The sections each person sees, in menu order. */
export const sectionsFor: Record<StaffRole, Section[]> = Object.fromEntries(
  STAFF_ROLES.map((r) => [r, SECTIONS.filter((s) => accessFor[r][s])]),
) as Record<StaffRole, Section[]>;
export const accessOf = (r: StaffRole, s: Section): Access | undefined => accessFor[r][s];

/** The preset role each person holds (Settings → Team). */
export type Preset = "Poster" | "Front desk" | "Approver" | "Kitchen" | "Sales" | "Administrator" | "Caregiver" | "Lantern lead";
export const presetOf: Record<StaffRole, Preset> = { events: "Approver", fitness: "Poster", sales: "Sales", manager: "Administrator", kitchen: "Kitchen", desk: "Front desk", caregiver: "Caregiver", lantern: "Lantern lead" };

/** A page on a community's public website: siteHref("kestrel-point", "/calendar") → "/kestrel-point/calendar". */
export const siteHref = (scope: StaffScope, path = "/") => (scope === "all" ? path : path === "/" ? `/${scope}` : `/${scope}${path}`);

/* ------------------------------------------------------------ people */

export interface StaffPerson { name: string; initials: string; role: string; color: string }
/** Keys are unique across communities, so one lookup (staffPeople in ./people.ts) serves every screen. */
export type PersonKey = string;

/* ------------------------------------------------------------ time helpers */

/** "12 min ago", "3 h ago", "Yesterday, 4:10 pm", "Mon, Oct 26, 9:12 am" */
export function ago(mins: number): string {
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  let t = nowMinutes() - mins;
  if (t < 0) t -= (mins * 37) % 173;
  if (t >= 0) return mins < 6 * 60 ? `${Math.round(mins / 60)} h ago` : `Today, ${fmtTime(round5(t))}`;
  const back = Math.ceil(-t / 1440);
  const tod = Math.min(18 * 60 + 40, Math.max(7 * 60 + 50, round5(((t % 1440) + 1440) % 1440)));
  return back === 1 ? `Yesterday, ${fmtTime(tod)}` : `${dayShort(addDays(today(), -back))}, ${fmtTime(tod)}`;
}
const round5 = (m: number) => Math.min(1435, Math.round(m / 5) * 5);

/** A fixed time today, or yesterday if that time hasn't come yet. */
export function atToday(min: number): string {
  return nowMinutes() >= min ? `Today, ${fmtTime(min)}` : `Yesterday, ${fmtTime(min)}`;
}

/** Day label for an offset in days: "Today", "Tomorrow", "Yesterday", "Fri, Oct 30". */
export function dayLabel(offset: number): string {
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  if (offset === -1) return "Yesterday";
  return dayShort(addDays(today(), offset));
}

/** Next Sunday (or today if Sunday): when the weekly email digest goes out. */
export function nextDigest(): string {
  const t = today();
  const d = addDays(t, (7 - t.getUTCDay()) % 7 || (nowMinutes() < 17 * 60 ? 0 : 7));
  return `${dayShort(d)}, 5:00 pm`;
}

/** The scorecard month: the current month from the 25th, otherwise last month. */
export function scorecardMonths() {
  const t = today();
  const m = t.getUTCDate() >= 25 ? t.getUTCMonth() : (t.getUTCMonth() + 11) % 12;
  const y = t.getUTCDate() >= 25 || t.getUTCMonth() > 0 ? t.getUTCFullYear() : t.getUTCFullYear() - 1;
  const pm = (m + 11) % 12;
  return { label: `${MONTHS[m]} ${y}`, month: MONTHS[m], prev: MONTHS[pm] };
}

/** Deterministic daily website visits for the last n days (ending today). `scale` sizes them to the community. */
export function dailyVisits(n = 30, offset = 0, scale = 1) {
  const t = today();
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(t, i - n + 1 - offset);
    const wd = d.getUTCDay();
    const weekly = [150, 232, 218, 210, 214, 196, 142][wd];
    const trend = 1 + (i / n) * 0.16 - offset / 300;
    const noise = (hash(iso(d)) % 40) - 20;
    return { date: iso(d), label: `${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}`, v: Math.round((weekly * trend + noise) * scale) };
  });
}

/* ------------------------------------------------------------ record types */

export interface Activity { who: PersonKey; mins: number; text: string; tone?: "ok" | "wait" | "info" }

export interface Send {
  id: string; title: string; audience: string; channels: string; by: PersonKey; mins: number;
  sent: number; delivered: number; opened: number; replied: number; lang?: number;
}

export interface Template { k: string; label: string; text: string }

export interface Thread {
  id: string; from: string; relation: string; resident: string; apt: string; lang: string;
  unread: boolean; mins: number; subject: string;
  msgs: { me?: boolean; who?: string; text: string; original?: string; mins: number }[];
}

export interface Contact {
  resident: string; apt: string; lantern?: boolean; contact: string; relation: string;
  phone: string; email: string; channel: "SMS" | "Email" | "SMS + email"; lang: string;
  sms: boolean; emailOpt: boolean; photos: boolean;
}

/** A family contact with a stable invented phone number (in the community's area code) and email. */
export function contactMaker(prefixes: string[], area = "916") {
  return (resident: string, apt: string, contact: string, relation: string, channel: Contact["channel"], lang = "English", opts = "111", lantern = false): Contact => {
    const h = hash(contact);
    const local = contact.toLowerCase().split(" ")[0].replace(/[^a-z]/g, "");
    const last = contact.toLowerCase().split(" ").slice(-1)[0].normalize("NFD").replace(/[^a-z]/g, "");
    const domains = ["gmail.com", "yahoo.com", "comcast.net", "icloud.com", "outlook.com", "sbcglobal.net"];
    return {
      resident, apt, lantern, contact, relation, channel, lang,
      phone: `(${area}) ${prefixes[h % prefixes.length]}-${String(1000 + (h % 8999)).padStart(4, "0")}`,
      email: `${local}.${last}@${domains[h % domains.length]}`,
      sms: opts[0] === "1", emailOpt: opts[1] === "1", photos: opts[2] === "1",
    };
  };
}

export interface Approval {
  id: string; by: PersonKey; mins: number; kind: string; title: string; detail: string; photo?: string;
  channels: string[]; note?: string; diff?: [string, string];
  /** Who approves it: the activities director for their team's posts with resident photos; the executive director for prices and special menus. */
  to: "events" | "manager";
  /** An event waiting for approval: what it will be on the calendar. `day` is the weekday of its next date (0 Sunday). */
  event?: { day: number; start: number; end: number; room: string; kind: "resident" | "family" | "public"; cat: Cat; cap?: number; desc: string };
}

export interface Ranking { q: string; pos: number; change: number; volume: number; url: string; hist: number[] }

export type Engine = "ChatGPT" | "Google AI Overviews" | "Perplexity" | "Gemini";

export interface Answer {
  engine: Engine; prompt: string; text: string; accuracy: "accurate" | "partly" | "wrong";
  recommended: boolean; position?: number; competitors: string[]; mins: number; cites?: string;
}

export interface WrongFact {
  id: string; claim: string; truth: string; engines: Engine[]; source: string; fix: string; fixUrl: string;
  status: "fixed" | "in progress" | "monitoring"; mins: number;
}

export interface Waiter { name: string; plan: string; joinedDays: number; deposit: boolean; note?: string }

export interface Tour { days: number; time: number; who: string; for: string; interest: "Independent Living" | "Assisted Living" | "Lantern Memory Care"; source: string; lunch?: boolean; note?: string;
  /** Who shows them round, if anyone has been assigned. Optional: a tour with no one by the day before is a reminder. */
  with?: PersonKey;
  /** The floor plan they asked to see when booking, if any. */
  plan?: string }

/**
 * A tour counts itself when the visitor checks in: they reply HERE to the reminder text, or the front desk taps Arrived.
 * Only a tour whose time has passed with no check-in needs a person ("did they come, or was it a no-show?").
 * In the demo, today's first tour checked in by text, the next one didn't, and so on.
 */
export interface TourCheckIn { at: number; how: string }
export function tourCheckIns(tours: Tour[], now: number): Map<string, TourCheckIn> {
  const out = new Map<string, TourCheckIn>();
  tours.filter((t) => t.days === 0 && t.time <= now).sort((a, b) => a.time - b.time).forEach((t, i) => {
    if (i % 2 === 0) out.set(t.who, { at: t.time - 6, how: "Replied HERE to the reminder" });
  });
  return out;
}

export interface Enquiry { name: string; mins: number; source: string; interest: string; status: "New" | "Contacted" | "Tour booked" | "Nurturing"; msg: string }

export interface ScoreRow { k: string; now: number; prev: number; target: number; fmt?: "pct" | "num" | "dec"; invert?: boolean }

export interface PhotoPerson { name: string; consent: boolean }
export interface PhotoPreset { k: string; src: string; label: string; title: string; caption: string; people: PhotoPerson[] }

/** One "Post once" starting point. `match` finds the real calendar event the preset is about (its date, time and seats). */
export interface PublishPreset { title: string; date: string; time: string; room: string; cap: string; desc: string; photo: string; titleEs: string }

/* ------------------------------------------------------------ one community's staff data */

export interface StaffData {
  slug: CommunitySlug;
  /** How the community appears on staff screens, texts, emails and flyers. */
  brand: {
    name: string; short: string; city: string; phone: string; domain: string; facebook: string;
    /** "Hello from Fairhollow!" */
    hello: string;
  };
  people: Record<PersonKey, StaffPerson>;
  /** Who does what, so screens can say "Waiting for Renata" or "for Priya Nandakumar". */
  roles: { approver: PersonKey; tours: PersonKey; lantern: PersonKey; menus: PersonKey; calendar: PersonKey; gbpReplies: PersonKey; desk: PersonKey };

  community: { residents: number; lanternResidents: number; apartments: number; occupied: number; families: number; lanternFamilies: number; contacts: number; smsReachable: number; emailReachable: number };
  languages: { k: string; n: number }[];
  /** Website traffic relative to the baseline curve in dailyVisits(). */
  visitScale: number;

  // dashboard
  weekKpis: { familiesReached: number; postsThisWeek: number; postsLastWeek: number; messagesSent: number; deliveredRate: number; openRate: number; openRateLast: number; toursBooked: number; toursLast: number };
  enquirySources: { label: string; value: number }[];
  enquirySourcesPrev: number[];
  activity: Activity[];
  /** Website freshness checklist. `mins` → "3 h ago"; `at` → a time today. */
  freshness: { title: string; detail: string; mins?: number; at?: number }[];

  // messages
  sends: Send[];
  templates: Template[];
  /** Two languages previewed in the composer, with the templates translated. */
  translations: { lang: string; code: string; n: number; tpl: Record<string, string> }[];
  alsoTranslated: string;
  composerEvent: string;
  threads: Thread[];
  /** Suggested replies by thread id. */
  suggestions: Record<string, string>;

  // families
  contacts: Contact[];
  importNote: string;
  residentNames: string[];
  lanternNames: string[];

  // publishing
  publish: {
    /** Finds the calendar event the "Event" preset is about. */
    eventTitle: string;
    eventDate: string;
    event: Omit<PublishPreset, "date" | "time" | "cap">;
    menu: PublishPreset;
    photo: Omit<PublishPreset, "date">;
    pdf: PublishPreset & { file: string };
    reserveEn: string;
    reserveEs: string;
    flyerAsk: string;
    flyerPost: string;
    /** Translated texts go out in these languages. */
    otherLangs: string;
    translated: number;
    lanternTranslated: number;
    lanternEmails: number;
    digestExtra: { title: string; when: string; photo: string };
  };
  photoPresets: PhotoPreset[];
  /** What the Menus screen says publishing does (website dining page, digest, large-print menu cards). */
  menus: { sub: string };
  approvals: Approval[];
  approvedRecently: { title: string; by: PersonKey; mins: number; ok: boolean; note?: string }[];
  approvalRules: { what: string; who: string }[];

  // SEO
  rankings: Ranking[];
  searchWeekly: { clicks: number[]; impressions: number[] };
  seo: { avgPos: number; avgPosDelta: number; ctrDelta: number; pagesIndexed: number };
  gbp: { views: number; viewsPrev: number; calls: number; callsPrev: number; directions: number; directionsPrev: number; clicks: number; clicksPrev: number; rating: number; reviews: number; newReviews: number };
  reviewsRecent: { name: string; stars: number; mins: number; text: string }[];
  topPages: { url: string; title: string; clicks: number; change: number }[];
  vitals: { k: string; v: string; note: string }[];

  // GEO
  engines: { k: Engine; short: string; score: number; prev: number; color: string }[];
  geoTrend: number[];
  answers: Answer[];
  wrongFacts: WrongFact[];

  // apartments
  planUnits: Record<string, { units: number; notice: number }>;
  occupancyDelta: number;
  waitlist: Waiter[];
  alerts: { plan: string; text: string; days: number; sent: number; opened: number; tours: number }[];
  moves: { ins: { name: string; plan: string; apt: string; days: number }[]; outs: { name: string; plan: string; days: number; note: string }[] };

  // tours
  tours: Tour[];
  tourLunch: string;
  enquiries: Enquiry[];
  followUps: { who: string; what: string; due: number; overdue: boolean }[];
  funnel: { label: string; value: number }[];
  firstReply: { value: string; delta: number };

  // scorecard
  scoreRows: ScoreRow[];
  topPosts: { title: string; kind: string; reach: number; opens: number; photo: string }[];
  highlights: string[];
}

/** A stable RSVP list and waitlist for a capped event. */
export function rsvpFor(d: Pick<StaffData, "residentNames" | "lanternNames">, id: string, taken: number, waitlist: number, lantern = false) {
  const pool = lantern ? [...d.lanternNames, ...d.residentNames] : d.residentNames;
  const start = hash(id) % pool.length;
  const pick = (n: number, from: number) => Array.from({ length: n }, (_, i) => pool[(from + i * 7) % pool.length]);
  const all = pick(taken + waitlist, start);
  return { going: all.slice(0, taken), waiting: all.slice(taken) };
}

/** The fitness director (the "fitness" sign-in): a member of the activities team, under the activities director. */
export const fitnessKey = (s: { people: Record<PersonKey, StaffPerson>; roles: { calendar: PersonKey } }): PersonKey =>
  Object.keys(s.people).find((k) => /Fitness Director/.test(s.people[k].role)) ?? s.roles.calendar;
