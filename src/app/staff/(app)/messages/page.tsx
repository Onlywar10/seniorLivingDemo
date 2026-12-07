import type { Metadata } from "next";
import { Inbox } from "@/components/staff/portal/Inbox";
import { NotYours } from "@/components/staff/portal/NotYours";
import { PickCommunity } from "@/components/staff/StaffCommunity";
import { PageHead } from "@/components/staff/ui";
import { sectionAccess } from "@/data/staff/access";
import { inbox } from "@/data/staff/messages";
import { viewer } from "@/data/staff/portal";
import { getStaffCommunity } from "@/data/staff/server";
import "@/app/staff/automations.css";
import { Icon } from "@/components/Icon";
import { AnnounceForm } from "@/components/staff/portal/AnnounceForm";
import { MessagesSentCard } from "@/components/staff/portal/AutoSummary";
import { Badge } from "@/components/staff/ui";
import { alphaProblems, messagesSent } from "@/data/staff/messagesAlpha";
import { announceSetup } from "@/data/staff/post";
import { accessOf, type StaffRole } from "@/data/staff/shared";
import type { CommunitySlug } from "@/lib/sites";
import { isAlpha } from "@/lib/demoMode";

export const metadata: Metadata = { title: "Communications" };

/** Every text and email conversation with families and residents, and replying to them. */
export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ open?: string; to?: string; draft?: string }> }) {
  const { as, access } = await sectionAccess("messages");
  if (!access) return <NotYours section="Communications" />;
  const sc = await getStaffCommunity();
  if (!sc) return <PickCommunity screen="Communications" />;
  // Alpha (demo control): no family-replies inbox or reply routing (staff.messages in src/data/alphaScope.ts).
  if (await isAlpha()) return <AlphaMessages slug={sc.s.slug} as={as} mine={access === "assigned"} />;
  const { convos, people } = inbox(sc.s.slug, as);
  const q = await searchParams;
  return (
    <>
      <PageHead title="Communications" sub={access === "assigned" ? "Conversations assigned to you, by text and email." : "Every conversation with families and residents, by text and email."} />
      <Inbox convos={convos} people={people} as={as} me={viewer(sc.s.slug, as).name} initialOpen={q.open} startWith={q.to ? { to: q.to, draft: q.draft ?? "" } : undefined} />
    </>
  );
}

/**
 * Alpha: Communications is sending, not a reply inbox. A text or email to the community or a care area (never by
 * interest), in each person's language, and how this week's messages went: delivered, failed, opted out. Quiet hours,
 * emergency priority and STOP are explained once. Posts that need approval still go through Post.
 */
function AlphaMessages({ slug, as, mine }: { slug: CommunitySlug; as: StaffRole; mine: boolean }) {
  const setup = announceSetup(slug);
  // By community and care area only: no floors.
  const byArea = { ...setup, audiences: setup.audiences.filter((a) => a.group !== "floor") };
  // What alpha sends (posts, the digest, reminders, alerts) and its delivery problems: no automations, no replies.
  const all = alphaProblems(slug, as, mine);
  const problems = all.slice(0, 8);
  const canSend = accessOf(as, "post") === "full";
  return (
    <>
      <PageHead title="Communications" sub="Texts and emails to residents and families, by community and care area, each in their own language." />
      <div className="sx-grid g-2">
        <div>
          {canSend ? (
            <AnnounceForm setups={[byArea]} card />
          ) : (
            <section className="sx-card sx-card-body"><p className="sx-hint" style={{ margin: 0 }}>Messages to residents and families are sent by the activities team and the executive director. You can see how this week’s went here.</p></section>
          )}
        </div>
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <MessagesSentCard m={messagesSent(slug, all, mine ? as : "manager")} />
          <section className="sx-card" aria-labelledby="cm-pb-h">
            <header className="sx-card-head"><div><h2 id="cm-pb-h">Delivery problems and opt-outs</h2><p>{mine ? "Your residents’ families" : "Everyone"} · the last 7 days</p></div></header>
            <ul className="pt-week">
              {problems.map((p) => (
                <li key={p.id}>
                  <span><b>{p.title}</b><small>{p.detail}</small></span>
                  <span><Badge tone={p.kind === "opted-out" ? "neutral" : "warn"}>{p.kind === "opted-out" ? "Opted out" : p.kind === "bounced" ? "Bounced" : "Failed"}</Badge><small>{p.when}</small></span>
                </li>
              ))}
              {!problems.length && <li><span className="sx-hint">Everything was delivered.</span></li>}
            </ul>
          </section>
          <section className="sx-card sx-card-body" aria-label="How messages go out">
            <ul className="pt-week" style={{ padding: 0 }}>
              <li><span><b><Icon name="globe" /> In each person’s language</b><small>Written in English, sent translated into the language on their record.</small></span></li>
              <li><span><b><Icon name="clock" /> Quiet hours</b><small>Nothing goes out overnight; it waits until 8:00 am.</small></span></li>
              <li><span><b><Icon name="alert" /> Emergencies first</b><small>An urgent message skips quiet hours and approval and goes out at once.</small></span></li>
              <li><span><b><Icon name="sms" /> STOP means stop</b><small>Anyone who replies STOP gets no more texts until they reply START. Email still reaches them.</small></span></li>
              <li><span><b><Icon name="check" /> Approval</b><small>Posts with resident photos, prices or special menus wait for their approver; emergencies don’t.</small></span></li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
