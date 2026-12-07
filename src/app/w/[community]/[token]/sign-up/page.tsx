import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveWeek } from "@/components/week/LiveWeek";
import { isCommunitySlug, residentWeek } from "@/data/staff/weekPage";

export const metadata: Metadata = { title: "Sign up", robots: { index: false, follow: false } };

/**
 * A resident's Sign up page: this week's activities, each with "I'll go" and "I can't make it after all". The same
 * token as their week page (one link per resident), reached from Your week and from event reminders. Linked only in
 * alpha (the demo control); beta's Your week does the same job on one page.
 */
export default async function SignUpActionPage({ params }: { params: Promise<{ community: string; token: string }> }) {
  const { community, token } = await params;
  if (!isCommunitySlug(community)) notFound();
  const data = residentWeek(community, token);
  if (!data) notFound();
  return (
    <main className="wk-page">
      <LiveWeek data={data} view="signup" weekHref={`/w/${community}/${token}`} />
    </main>
  );
}
