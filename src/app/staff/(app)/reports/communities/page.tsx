import type { Metadata } from "next";
import "@/app/staff/reports.css";
import { ReportTabs } from "@/components/staff/portal/CalendarTabs";
import { NotYours } from "@/components/staff/portal/NotYours";
import { Leadership } from "@/components/staff/portal/ReportsLeadership";
import { mayOpen } from "@/components/staff/portal/ReportsNav";
import { NotThisReport } from "@/components/staff/portal/ReportsParts";
import { sectionAccess } from "@/data/staff/access";
import { betaOnlyRoute } from "@/lib/demoMode";

export const metadata: Metadata = { title: "All communities" };

/** The leadership view, whichever community is selected (or all of them). */
export default async function LeadershipPage() {
  // Alpha (demo control): this page waits for beta.
  const gate = await betaOnlyRoute("staff.reports.extra", { back: "/staff/reports", backLabel: "Back to Reports" });
  if (gate) return gate;
  const { access } = await sectionAccess("reports");
  if (!access) return <NotYours section="Reports" />;
  if (!mayOpen(access, "communities")) return <NotThisReport title="All communities" access={access} />;
  return <Leadership tabs={<ReportTabs access={access} />} />;
}
