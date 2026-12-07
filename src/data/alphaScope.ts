// The alpha cut, in one place. The demo has two modes (src/lib/demoMode.ts): "beta" is the whole demo, "alpha" shows
// only what the alpha product ships. Everything alpha hides or simplifies is listed here, keyed by where it lives, so
// the cut can be reviewed in one file; screens read from it through alphaHides(), <BetaOnly>, <AlphaOnly> and
// betaOnlyRoute(). Anything not listed is the same in both modes.
//
// - hide: gone in alpha. A route marked hide shows "Coming in beta" instead, and links to it are removed.
// - simplify: still there in alpha, in a smaller form; the entries under it say what goes.
// - keep: the same in both modes. Listed only for the record, where a reviewer might expect a cut (alphaHides is false).
//
// Source: Kinlight Alpha (MVP): Features and Demo Trim (rev 61). Not to be confused with the older screens that carry
// "alpha" in their names (src/data/staff/alpha.ts, src/components/staff/alpha/*): those are ordinary beta screens.
import { withinCommunity } from "@/lib/sites";
import type { Access, Section } from "./staff/shared";

export type Cut = "hide" | "simplify" | "keep";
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
  "staff.messages.floors": { cut: "hide", what: "Targeting by floor, on Communications and Post (community and care area only)." },
  "staff.messages.familyReplies": { cut: "hide", what: "The family-replies inbox and reply routing." },
  "staff.messages.automatic": { cut: "hide", what: "The Automatic messages count (every automation, and replies handled). Alpha shows Messages sent: posts, the weekly digest, event reminders and alerts." },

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
  "staff.calendar.checkInCards": { cut: "hide", what: "Scanning residents’ check-in cards at the door (a tap list or a photo of the sign-in sheet stays)." },
  "staff.calendar.textSignups": { cut: "hide", what: "Signing up by replying YES to a text: residents sign up on Your week or at the desk." },

  "staff.post.import": { cut: "hide", what: "Post’s Import (a calendar, note or menu): the Kinlight team brings these in by hand in the pilot." },

  "staff.menus": { cut: "simplify", what: "Cycle menus, meal periods, specials and the printable menu. No booking, menu text, import, setup or dining requests." },
  // Back in alpha: the feature list marks "Cycle menus, menu templates and the dining desk" Keep (row 9).
  "staff.menus.desk": { cut: "keep", what: "The dining desk: each restaurant, live today, the menu, coming up, holiday and theme menus." },
  "staff.menus.cycle": { cut: "keep", what: "Cycle menus: the menu repeats on its cycle, and the weekly checks it raises (tags, holidays, a cycle dish a holiday displaces, holiday hours)." },
  "staff.menus.templates": { cut: "keep", what: "Menu templates: cycle menu, always available, daily specials." },
  "staff.menus.setup": { cut: "hide", what: "Menu setup." },
  "staff.menus.diningRequests": { cut: "hide", what: "Dining requests." },
  "staff.menus.import": { cut: "hide", what: "Menu import (the Kinlight team does it at onboarding)." },
  "staff.menus.bookings": { cut: "hide", what: "Booking meals: seats, seatings, waitlists and guests per apartment on holiday and theme menus, and reserving by text." },
  "staff.menus.morningText": { cut: "hide", what: "The morning menu text and answers to “What’s for lunch?” by text (menus still go to the website, print and the digest)." },

  "staff.website": { cut: "simplify", what: "One card: pages are edited in Catapult, an Open Catapult button (single sign-on), and the live blocks this community shows." },
  "staff.website.editor": { cut: "hide", what: "The page editor, block editor and freshness tracker." },
  "staff.website.resources": { cut: "hide", what: "Resources." },
  "staff.website.apartments": { cut: "hide", what: "Apartments (in Catapult for the alpha)." },
  "staff.website.galleries": { cut: "hide", what: "Galleries (in Catapult for the alpha)." },
  "staff.website.languages": { cut: "hide", what: "Languages (in Catapult for the alpha)." },

  "staff.people": { cut: "simplify", what: "Residents, families linked to residents, staff, language and consent, Remove a resident." },
  "staff.people.away": { cut: "hide", what: "“I’m away until”." },
  "staff.people.welcome": { cut: "hide", what: "The move-in welcome checklist." },
  "staff.people.interests": { cut: "hide", what: "Residents’ interests: the Interest filter and the Interests on About (they drive interest targeting and personal invites)." },
  "staff.people.insights": { cut: "hide", what: "Attendance insights on People: “Haven’t been out in 2 weeks” and “Not out in N days”." },
  "staff.people.report": { cut: "hide", what: "The resident’s Report tab (participation report, print for a care conference) and “Log a 1:1 visit”." },
  "staff.people.kinlightTexts": { cut: "hide", what: "Personal invite texts and the daily Morning menu text in Kinlight sent and on the Family tab (the digest, alerts and event reminders stay)." },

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
  "staff.reports.seatsAndAlerts": { cut: "hide", what: "Seats left on the scorecard’s top posts, and the apartment availability alert in its highlights." },

  "staff.settings": { cut: "simplify", what: "Community details, floors and areas, activity categories, data export, one standard print template. Team, roles and approval rules read-only (Catapult user groups)." },
  "staff.settings.editPermissions": { cut: "hide", what: "Editing team, roles and approval rules (set in Catapult user groups)." },
  "staff.settings.areas": { cut: "hide", what: "“Who looks after whom”." },
  "staff.settings.signalRules": { cut: "hide", what: "Signal rules." },
  "staff.settings.brandedPrint": { cut: "hide", what: "Branded print templates." },
  "staff.settings.library": { cut: "hide", what: "The content library." },
  "staff.settings.communityFacts": { cut: "hide", what: "Editing the community’s name, phone and address in Kinlight (they come from Catapult, which owns community facts)." },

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
  "site.dining.bookings": { cut: "hide", what: "Dining staff booking lunches and private dinners (the dining page’s team copy)." },

  /* ------------------------------------------------------------ resident, survey and phone pages */
  "week.seats": { cut: "hide", what: "Seat limits and waitlists on the resident’s Your week page." },
  "week.pickedForYou": { cut: "hide", what: "“Picked for you” on Your week: activities matched to the resident’s interests (alpha’s Your week puts today first, and links to Sign up)." },
  "surveyPage": { cut: "hide", what: "Survey pages (/s/…): surveys run in Google Forms.", routes: [/^\/s\/.+/] },
  "phones.rsvpStories": { cut: "hide", what: "Family RSVP stories (Open House & Lunch, Family Barbecue)." },
  "phones.checkinCards": { cut: "hide", what: "Check-in cards scanned at the door (attendance is a tap list or a photo of the sign-in sheet)." },
  "phones.familyShare": { cut: "hide", what: "The resident choosing what their family sees." },
  "phones.waitlistStep": { cut: "hide", what: "Marking an apartment available tells the waitlist (waitlist alerts are run by hand in the pilot)." },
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
