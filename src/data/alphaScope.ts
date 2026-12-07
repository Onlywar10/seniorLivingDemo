// The alpha cut, in one place. The demo has two modes (src/lib/demoMode.ts): "beta" is the whole demo, "alpha" shows
// only what the alpha product ships. Everything alpha hides or simplifies is listed here, keyed by where it lives, so
// the cut can be reviewed in one file; screens read from it through alphaHides(), <BetaOnly>, <AlphaOnly> and
// betaOnlyRoute(). Anything not listed is the same in both modes.
//
// - hide: gone in alpha. A route marked hide shows "Coming in beta" instead, and links to it are removed.
// - simplify: still there in alpha, in a smaller form; the entries under it say what goes.
//
// Source: Kinlight Alpha (MVP): Features and Demo Trim (rev 61). Not to be confused with the older screens that carry
// "alpha" in their names (src/data/staff/alpha.ts, src/components/staff/alpha/*): those are ordinary beta screens.
import { withinCommunity } from "@/lib/sites";
import type { Access, Section } from "./staff/shared";

export type Cut = "hide" | "simplify";
export interface ScopeEntry {
  cut: Cut;
  /** What alpha does instead, in plain words. */
  what: string;
  /** Routes it covers (staff paths, or community-relative public paths). A hidden route shows "Coming in beta". */
  routes?: RegExp[];
}

const scope = {
  /* ------------------------------------------------------------ staff workspace (/staff) */
  "staff.today": { cut: "simplify", what: "One “This week” list: approvals waiting, posts due, events today. No role dashboards." },
  "staff.today.roleDashboards": { cut: "hide", what: "The per-role Today dashboards (Needs you queues, tours, signals)." },
  "staff.today.signalRules": { cut: "hide", what: "“What reaches Today” signal rules." },

  "staff.messages": { cut: "simplify", what: "Texts and emails with translation, opt-out, quiet hours, emergency priority, delivery tracking and approval. Target by community and care area only." },
  "staff.messages.interestTargeting": { cut: "hide", what: "Targeting by interest." },
  "staff.messages.familyReplies": { cut: "hide", what: "The family-replies inbox and reply routing." },

  "staff.automations": { cut: "hide", what: "Automations.", routes: [/^\/staff\/automations(\/|$)/] },

  "staff.calendar": { cut: "simplify", what: "Repeats, categories, room, leader, one staff-only notes field, attendance (tap list or sign-in sheet photo)." },
  "staff.calendar.roomClash": { cut: "hide", what: "Room clash warnings." },
  "staff.calendar.requests": { cut: "hide", what: "Calendar requests (family seat requests)." },
  "staff.calendar.seats": { cut: "hide", what: "Seat limits and waitlists." },
  "staff.calendar.invites": { cut: "hide", what: "Personal invites." },
  "staff.calendar.leaderMaterials": { cut: "hide", what: "Leader materials, step-by-step plan and bus stops (one staff-only notes field stays)." },
  "staff.calendar.planning": { cut: "hide", what: "Expected numbers, regulars and photo tags." },
  "staff.calendar.familyRsvps": { cut: "hide", what: "Family RSVPs." },
  "staff.calendar.lanternView": { cut: "hide", what: "The Lantern view (Lantern stays as a category)." },
  "staff.calendar.ideas": { cut: "hide", what: "The Ideas panel beside the calendar (residents’ ideas and what was most and least attended)." },

  "staff.menus": { cut: "simplify", what: "Weekly menus, meal periods, specials and the printable menu." },
  "staff.menus.desk": { cut: "hide", what: "The dining desk." },
  "staff.menus.cycle": { cut: "hide", what: "Cycle menus." },
  "staff.menus.templates": { cut: "hide", what: "Menu templates." },
  "staff.menus.setup": { cut: "hide", what: "Menu setup." },
  "staff.menus.diningRequests": { cut: "hide", what: "Dining requests." },
  "staff.menus.import": { cut: "hide", what: "Menu import (the Kinlight team does it at onboarding)." },

  "staff.website": { cut: "simplify", what: "One card: pages are edited in Catapult, an Open Catapult button (single sign-on), and the live blocks this community shows." },
  "staff.website.editor": { cut: "hide", what: "The page editor, block editor and freshness tracker." },
  "staff.website.resources": { cut: "hide", what: "Resources." },
  "staff.website.apartments": { cut: "hide", what: "Apartments (in Catapult for the alpha)." },
  "staff.website.galleries": { cut: "hide", what: "Galleries (in Catapult for the alpha)." },
  "staff.website.languages": { cut: "hide", what: "Languages (in Catapult for the alpha)." },

  "staff.people": { cut: "simplify", what: "Residents, families linked to residents, staff, language and consent, Remove a resident." },
  "staff.people.away": { cut: "hide", what: "“I’m away until”." },
  "staff.people.welcome": { cut: "hide", what: "The move-in welcome checklist." },

  "staff.feedback": { cut: "hide", what: "Feedback (ideas, concerns, thank-yous).", routes: [/^\/staff\/feedback(\/|$)/] },

  "staff.surveys": { cut: "simplify", what: "Surveys run in Google Forms: the community’s form links and a results summary." },
  "staff.surveys.builder": { cut: "hide", what: "The survey builder.", routes: [/^\/staff\/surveys\/.+/] },

  "staff.prospects": { cut: "hide", what: "Apartments: the waitlist is run by hand in the pilot.", routes: [/^\/staff\/prospects(\/|$)/] },

  "staff.tours": { cut: "simplify", what: "A list of booked tours with outcome and source (sent to the operator’s sales system)." },
  "staff.tours.extras": { cut: "hide", what: "Choosing who shows a visitor round, and the Apartments link." },

  "staff.reports": { cut: "simplify", what: "The Scorecard and Attendance tabs only." },
  "staff.reports.extra": {
    cut: "hide",
    what: "Engagement, Families, Surveys, Website and AI search, All communities, Today and Prospect numbers.",
    routes: [/^\/staff\/reports\/(engagement|families|surveys|search|communities|today)(\/|$)/],
  },

  "staff.settings": { cut: "simplify", what: "Community details, floors and areas, activity categories, data export, one standard print template. Team, roles and approval rules read-only (Catapult user groups)." },
  "staff.settings.editPermissions": { cut: "hide", what: "Editing team, roles and approval rules (set in Catapult user groups)." },
  "staff.settings.areas": { cut: "hide", what: "“Who looks after whom”." },
  "staff.settings.signalRules": { cut: "hide", what: "Signal rules." },
  "staff.settings.brandedPrint": { cut: "hide", what: "Branded print templates." },
  "staff.settings.library": { cut: "hide", what: "The content library." },

  "staff.card": { cut: "simplify", what: "Approval cards follow the fixed Catapult-group rules; no per-rule settings." },

  /* ------------------------------------------------------------ public community sites (/[community]) */
  "site.calendar.lanternView": { cut: "hide", what: "The Lantern view of the calendar (Lantern events stay as a category)." },
  "site.events.reservations": { cut: "hide", what: "Public event reservations: the form, apartment number, departure point and seats left." },
  "site.dining.lunchBooking": { cut: "hide", what: "Booking lunch from the dining page." },
  "site.plans.availability": { cut: "hide", what: "Live availability counts on floor plans." },
  "site.plans.alertSignup": { cut: "hide", what: "Availability alert sign-up." },
  "site.photos.albums": { cut: "hide", what: "The albums feature (plain galleries stay)." },
  "site.stayConnected.topics": { cut: "hide", what: "Topic choices on Stay connected." },
  "site.careAssessment": { cut: "hide", what: "The care assessment.", routes: [/^\/care-assessment(\/|$)/] },
  "site.costComparison": { cut: "hide", what: "The cost comparison.", routes: [/^\/cost-comparison(\/|$)/] },
  "site.guides": { cut: "hide", what: "Senior living guides.", routes: [/^\/guides(\/|$)/] },

  /* ------------------------------------------------------------ resident, survey and phone pages */
  "week.seats": { cut: "hide", what: "Seat limits and waitlists on the resident’s Your week page." },
  "surveyPage": { cut: "hide", what: "Survey pages (/s/…): surveys run in Google Forms.", routes: [/^\/s\/.+/] },
  "phones.rsvpStories": { cut: "hide", what: "Family RSVP stories (Open House & Lunch, Family Barbecue)." },
} satisfies Record<string, ScopeEntry>;

export type AlphaKey = keyof typeof scope;
export const alphaScope: Record<AlphaKey, ScopeEntry> = scope;

/** Is this part of the demo gone in alpha? */
export const alphaHides = (key: AlphaKey) => alphaScope[key].cut === "hide";

/** A role whose only part of a section is something alpha hides loses the whole section from its menu. */
const partHidden: Partial<Record<Access, AlphaKey>> = { "dining-requests": "staff.menus.diningRequests", "prospect-numbers": "staff.reports.extra" };

/**
 * Is this staff section gone from the menu in alpha? Either the whole section waits for beta (Automations, Feedback,
 * Apartments), or the role's only part of it does (the front desk's Menus is Dining requests only).
 */
export const alphaSectionHidden = (s: Section, access?: Access) => {
  const e = (alphaScope as Record<string, ScopeEntry>)[`staff.${s}`];
  const part = access && partHidden[access];
  return e?.cut === "hide" || (!!part && alphaHides(part));
};

/**
 * Does this link lead to a page alpha hides? Takes staff paths (/staff/…), survey pages (/s/…) and public paths, with
 * or without a language or community prefix (/es/alder-bend/guides and /guides both match). "~/…" is the Wrenhaven
 * parent site, which alpha leaves alone.
 */
export function hiddenInAlpha(href: string): boolean {
  if (href.startsWith("~") || /^[a-z]+:/i.test(href)) return false;
  const raw = href.split(/[?#]/)[0].replace(/^\/(es|zh)(?=\/|$)/, "") || "/";
  const path = raw.startsWith("/staff") || raw.startsWith("/s/") ? raw : withinCommunity(raw);
  return (Object.values(alphaScope) as ScopeEntry[]).some((e) => e.cut === "hide" && e.routes?.some((r) => r.test(path)));
}
