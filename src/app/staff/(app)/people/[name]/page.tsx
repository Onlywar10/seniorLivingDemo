import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "@/app/staff/reports.css";
import "@/app/staff/automations.css";
import { Icon } from "@/components/Icon";
import { BackLink } from "@/components/staff/portal/BackLink";
import { ResidentPage, type ResidentTab } from "@/components/staff/portal/ResidentPage";
import { PickCommunity } from "@/components/staff/StaffCommunity";
import { INTERESTS } from "@/data/staff/engage";
import { viewer } from "@/data/staff/portal";
import { residentProfile } from "@/data/staff/resident";
import { automationNames, sentAbout } from "@/data/staff/automations";
import { ALPHA_SENT_NAMES, alphaSentAbout } from "@/data/staff/alphaSent";
import { alphaHides } from "@/data/alphaScope";
import { alphaRemovalPlan, removalPlan } from "@/data/staff/removal";
import { isAlpha } from "@/lib/demoMode";
import { iso, today } from "@/lib/clock";
import { getAreaState, getStaffCommunity, getStaffRole } from "@/data/staff/server";
import { presetOf, sectionsFor } from "@/data/staff/shared";

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  return { title: decodeURIComponent((await params).name) };
}

const TABS: ResidentTab[] = ["week", "about", "family", "kinlight", "notes", "report"];

/** One resident's page: their week, about them, their family and every message, staff notes, and a participation report.
 *  Open to every role: a name anywhere in the staff area opens the person, whether or not People is in that role's
 *  menu. Without People, the way back is to where they came from, not the People list. */
export default async function ResidentRoute({ params, searchParams }: { params: Promise<{ name: string }>; searchParams: Promise<{ tab?: string; welcome?: string; msg?: string; member?: string }> }) {
  const as = await getStaffRole();
  const hasPeople = sectionsFor[as].includes("people");
  const sc = await getStaffCommunity();
  if (!sc) return <PickCommunity screen="This resident" />;
  const name = decodeURIComponent((await params).name);
  const { tab, welcome, msg, member } = await searchParams;
  const p = residentProfile(sc.s.slug, name, await getAreaState());
  if (!p) notFound();
  const me = viewer(sc.s.slug, as);
  const plan = as === "manager" || presetOf[as] === "Approver" ? removalPlan(sc.s.slug, p.record, p.legal) : undefined;
  // Alpha (demo control): Remove a resident stays, without the beta parts (invites, family requests, waitlists).
  const alpha = await isAlpha();
  // Alpha (demo control): "Kinlight sent" lists what the alpha sends: the Sunday digest, event reminders, alerts and
  // each morning's Your week link.
  const alphaSent = alpha && alphaHides("staff.people.kinlightTexts");
  return (
    <>
      <p className="rs-back">{hasPeople ? <Link className="sx-link" href="/staff/people"><Icon name="left" /> People</Link> : <BackLink fallback="/staff/today" />}</p>
      <ResidentPage
        p={p}
        me={me.name}
        community={sc.s.brand.name}
        interests={INTERESTS}
        tab={member ? "family" : TABS.includes(tab as ResidentTab) ? (tab as ResidentTab) : "week"}
        member={member}
        openWelcome={welcome === "1"}
        messageTo={msg}
        sent={alphaSent ? alphaSentAbout(sc.s.slug, p) : sentAbout(sc.s.slug, p.record.name)}
        autoNames={alphaSent ? { ...automationNames(sc.s.slug), ...ALPHA_SENT_NAMES } : automationNames(sc.s.slug)}
        todayIso={iso(today())}
        removal={plan && alpha ? alphaRemovalPlan(plan) : plan}
        as={as}
        approver={sc.s.people[sc.s.roles.approver]?.name ?? ""}
        phone={sc.c.site.phone}
      />
    </>
  );
}
