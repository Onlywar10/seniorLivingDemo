import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveWeek } from "@/components/week/LiveWeek";
import { isCommunitySlug, residentWeek } from "@/data/staff/weekPage";
import { isAlpha } from "@/lib/demoMode";

export const metadata: Metadata = { title: "Your week", robots: { index: false, follow: false } };

/**
 * A resident's week page: the link in their Sunday text. No sign-in; the link alone is enough. In alpha (the demo
 * control) it puts today at the top, then what they're signed up for, and links to their Sign up page (./sign-up).
 */
export default async function WeekActionPage({ params }: { params: Promise<{ community: string; token: string }> }) {
  const { community, token } = await params;
  if (!isCommunitySlug(community)) notFound();
  const data = residentWeek(community, token);
  if (!data) notFound();
  const alpha = await isAlpha();
  return (
    <main className="wk-page">
      {alpha ? <LiveWeek data={data} view="today" signUpHref={`/w/${community}/${token}/sign-up`} /> : <LiveWeek data={data} />}
    </main>
  );
}
