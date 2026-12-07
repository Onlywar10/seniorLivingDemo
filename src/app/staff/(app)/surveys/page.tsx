import type { Metadata } from "next";
import Link from "next/link";
import "@/app/staff/automations.css";
import "@/app/staff/surveys.css";
import { Icon } from "@/components/Icon";
import { Help } from "@/components/staff/portal/Help";
import { NotYours } from "@/components/staff/portal/NotYours";
import { SurveyList } from "@/components/staff/portal/SurveyList";
import { SurveyForms } from "@/components/staff/portal/SurveyForms";
import { hash } from "@/lib/clock";
import { isAlpha } from "@/lib/demoMode";
import { PickCommunity } from "@/components/staff/StaffCommunity";
import { PageHead } from "@/components/staff/ui";
import { sectionAccess } from "@/data/staff/access";
import { viewer } from "@/data/staff/portal";
import { getStaffCommunity } from "@/data/staff/server";
import { SURVEY_AREA, previewPeople, surveyRows, templatesOf } from "@/data/staff/surveys";

export const metadata: Metadata = { title: "Surveys" };

/**
 * Surveys: staff make, send and repeat their own surveys, the way they make an event. The administrator and approvers
 * make any survey; area owners make surveys for their own area (dining, Lantern); everyone else makes their own.
 * Results are in Reports.
 */
export default async function SurveysPage() {
  const { as, access } = await sectionAccess("surveys");
  if (!access) return <NotYours section="Surveys" />;
  const sc = await getStaffCommunity();
  if (!sc) return <PickCommunity screen="Surveys" />;
  const { s, c } = sc;
  const me = viewer(s.slug, as);
  const area = SURVEY_AREA[as];
  const approver = s.people[s.roles.approver]?.name ?? "";
  // Alpha (demo control): surveys run in Google Forms. The community's form links and a results summary; no builder,
  // no drafts or approvals here.
  if (await isAlpha()) {
    const forms = surveyRows(s.slug, as)
      .filter((r) => r.status !== "draft" && r.status !== "waiting")
      .map((r) => ({ ...r, link: `https://forms.gle/${hash(`${s.slug}:${r.id}`).toString(36).padStart(7, "x").slice(0, 10)}` }));
    return (
      <>
        <PageHead title="Surveys" sub={`Surveys at ${s.brand.name} run in Google Forms. Share a form’s link anywhere you post; replies come back here.`}>
          <Help label="How surveys work" align="end">
            <p>Make or change a form in Google Forms. Each form’s link can go in a post, a text, an email or the newsletter, and a printed copy can carry its QR code.</p>
            <p>Replies are counted here, form by form.</p>
          </Help>
        </PageHead>
        <SurveyForms rows={forms} community={s.brand.name} />
      </>
    );
  }
  return (
    <>
      <PageHead title="Surveys" sub={area === "all" ? `Ask residents, families and staff at ${s.brand.name}. Results are in Reports.` : area ? `Surveys for ${area === "dining" ? "dining" : area === "lantern" ? "Lantern" : "your area"} at ${s.brand.name}. Results are in Reports.` : `Your own surveys at ${s.brand.name}: make one, send it, and see the answers under Results.`}>
        <Help label="How surveys work" align="end">
          <p>Each survey is a short invitation by text or email with a personal link to a survey page. No app, no login. A printed copy with a QR code is ready for anyone who prefers paper, and staff can read it aloud.</p>
          <p>A new survey goes to {approver.split(" ")[0]} once before it first sends. Approved templates send without asking again.</p>
        </Help>
        <Link href="/staff/reports/surveys" className="sx-btn"><Icon name="chart" /> Results</Link>
        <Link href="/staff/surveys/new" className="sx-btn sx-btn-primary"><Icon name="plus" /> New survey</Link>
      </PageHead>
      <SurveyList rows={surveyRows(s.slug, as)} templates={templatesOf(s.slug)} admin={as === "manager"} approver={approver} me={me.name} community={c.site.name} phone={c.site.phone} domain={s.brand.domain} people={previewPeople(s.slug)} />
    </>
  );
}
