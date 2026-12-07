"use client";

// Post: where anything new is created, and where events are changed. Four things: an event, an announcement, a photo
// post (photos from a phone for an event) or an import (a calendar, a whiteboard, a note or a menu, read by Kinlight;
// beta only). Blog and social posts come later. Edit on an event in Calendar or Today opens here too
// (?edit=<id>&date=<date>), with the event filled in. Each event's photos are also in Calendar; resources on the
// Website; planning help in Calendar → Plan. Below the form, Recent posts shows where each of the last few went.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import type { Cat } from "@/data/shared";
import type { CalEvent } from "@/data/staff/calEvents";
import type { Interest } from "@/data/staff/engage";
import type { PreviewSetup } from "@/data/staff/pool";
import type { AnnounceSetup, IdeaPrefill, ImportSetup, NewEventSetup, PhotoPostSetup, RecentPost } from "@/data/staff/post";
import { Icon } from "../../Icon";
import { applyChanges, keyOf, useEventChanges } from "../eventStore";
import { say, useDecide, useDecisions, useLeaders } from "../store";
import { AnnounceForm } from "./AnnounceForm";
import { leaderOf } from "./EventSheet";
import { NewEvent, type EventPrefill } from "./NewEvent";
import { useHidden } from "../../demo/DemoMode";
import { PhotoPost } from "./PhotoPost";
import { Import } from "./PostImport";
import { RecentPosts } from "./WhereItWent";

export type PostKind = "event" | "announcement" | "photo" | "import";
const POST_KINDS: PostKind[] = ["event", "announcement", "photo", "import"];

const kinds: Record<PostKind, { label: string; icon: "calendar" | "upload" | "bell" | "image"; hint: string }> = {
  event: { label: "Event", icon: "calendar", hint: "One-off or repeating" },
  announcement: { label: "Announcement", icon: "bell", hint: "News that isn’t an event" },
  photo: { label: "Photo", icon: "image", hint: "From your phone, for an event" },
  import: { label: "Import", icon: "upload", hint: "A calendar, note or menu" },
};
const later = [
  { label: "Blog post", icon: "doc" as const, when: "Coming in Beta" },
  { label: "Social post", icon: "share" as const, when: "Coming in Full House" },
];

/** An event to change, opened from Calendar or Today. `date` is the date it had on the calendar to begin with. */
export interface EditTarget {
  id: string; date: string; base?: CalEvent; back: { href: string; label: string };
  /** Waiting for this person's approval: who sent it, and the Today card it came from. */
  approval?: { card: string; by: string; role: string; kind: string; note?: string; photo?: string; channels: string[] };
}

export interface PostDeskProps {
  initial: PostKind;
  /** The kinds this person may add (sales: announcements only). */
  only?: PostKind[];
  event?: NewEventSetup;
  idea?: IdeaPrefill;
  /** Start a new event on this day, or from this template (Calendar's "+ Add"). */
  prefill?: EventPrefill;
  imp?: ImportSetup;
  ann: AnnounceSetup[];
  preview?: PreviewSetup;
  edit?: EditTarget;
  /** Photo posts: the community's photos, photo consent and recent events. */
  photo?: PhotoPostSetup;
  /** Preselect the event a photo post is for ("id@date"). */
  photoEvent?: string;
  /** The last few posts, for "Where it went". */
  recent?: RecentPost[];
}

export function PostDesk(p: PostDeskProps) {
  // Import is beta only (alphaScope "staff.post.import"): the Kinlight team brings calendars and menus in by hand.
  const noImport = useHidden("staff.post.import");
  const allowed = (p.only ?? POST_KINDS).filter((k) => (k !== "import" || (p.imp && !noImport)) && (k !== "photo" || p.photo));
  const [chosen, setKind] = useState<PostKind>(allowed.includes(p.initial) ? p.initial : allowed[0]);
  // Switching the demo to alpha while on Import falls back to the first kind left.
  const kind = allowed.includes(chosen) ? chosen : allowed[0];
  const [n, setN] = useState(0);

  const choose = (k: PostKind) => {
    setKind(k);
    try { window.history.replaceState(null, "", `?type=${k}`); } catch { /* the address bar is a convenience only */ }
  };

  if (p.edit && p.event) return <div className="po"><div className="po-main"><EditEvent edit={p.edit} setup={p.event} preview={p.preview} /></div></div>;

  return (
    <div className="po">
      {allowed.length > 1 && (
        <div className="pt-types po-types" role="group" aria-label="What are you adding?">
          {allowed.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => choose(k)}>
              <Icon name={kinds[k].icon} />
              <b>{kinds[k].label}</b>
              <small>{kinds[k].hint}</small>
            </button>
          ))}
          {later.map((x) => (
            <button key={x.label} type="button" className="po-later" disabled aria-disabled="true">
              <Icon name={x.icon} />
              <b>{x.label}</b>
              <small>{x.when}</small>
            </button>
          ))}
        </div>
      )}

      <div className="po-main">
        {kind === "event" && p.event && <NewEvent key={n} setup={p.event} preview={p.preview} idea={n === 0 ? p.idea : undefined} prefill={n > 0 ? {} : p.prefill} onAnother={() => setN((x) => x + 1)} />}
        {kind === "announcement" && <AnnounceForm card setups={p.ann} />}
        {kind === "photo" && p.photo && <PhotoPost setup={p.photo} event={p.photoEvent} />}
        {kind === "import" && p.imp && <Import setup={p.imp} eventSetup={p.event} />}
        {p.recent && <RecentPosts posts={p.recent} />}
      </div>
    </div>
  );
}

const noop = () => () => {};
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Change an event that's on the calendar: the event as this browser has it (with earlier changes), in the same form. */
function EditEvent({ edit, setup, preview }: { edit: EditTarget; setup: NewEventSetup; preview?: PreviewSetup }) {
  const router = useRouter();
  const ch = useEventChanges();
  const leaders = useLeaders();
  // This browser's changes are only known once the page is running, so the form waits for them.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  if (!ready) return <div className="sx-card sx-card-body po-wait" aria-busy="true">Opening the event…</div>;
  const k = `${edit.id}@${edit.date}`;
  const e = applyChanges(edit.base ? [edit.base] : [], ch).find((x) => keyOf(x) === k);
  if (!e) {
    return (
      <div className="sx-card sx-card-body po-done">
        <p>That event isn’t on the calendar any more.</p>
        <div className="pt-act"><Link className="sx-btn sx-btn-primary" href={edit.back.href}><Icon name="left" /> {edit.back.label}</Link></div>
      </div>
    );
  }
  const lead = leaderOf(e, leaders);
  return (
    <>
    {edit.approval && <ApproveBar a={edit.approval} title={e.title} />}
    <NewEvent
      key={k}
      setup={setup}
      preview={preview}
      back={edit.back}
      editing={{ id: e.id, title: e.title, date: e.date, orig: e.orig, start: e.start, room: e.room, desc: e.desc, cost: e.cost, lantern: e.lantern, rule: e.rule, newsletter: e.newsletter }}
      prefill={{ familyOk: e.familyOk, leader: lead ?? "", lantern: e.lantern, title: e.title, date: e.date, time: hhmm(e.start), minutes: (e.end ?? e.start + 60) - e.start, kind: e.kind, cap: e.cap, repeat: !!e.rule, room: e.room, cat: e.cat as Cat, interests: (e.interests ?? e.invites?.interests ?? []) as Interest[], photos: !!e.wanted, plan: e.plan, stops: e.stops }}
      onCancel={() => router.push(edit.back.href)}
    />
    </>
  );
}

/** Above an event waiting for approval: who sent it, and Approve or Send back (with a note to them). */
function ApproveBar({ a, title }: { a: NonNullable<EditTarget["approval"]>; title: string }) {
  const router = useRouter();
  const decide = useDecide();
  const decided = useDecisions()[a.card];
  const [back, setBack] = useState(false);
  const [note, setNote] = useState("");
  const by = a.by.split(" ")[0];
  if (decided)
    return (
      <div className="sx-card sx-card-body po-approve done" role="status">
        <p><Icon name="check" /> <b>{decided === "approved" ? `Approved. ${title} is on the calendar, and ${by} is told.` : `Sent back to ${by} with your note. Nothing went out.`}</b></p>
        <div className="pt-act">
          <Link className="sx-btn sx-btn-primary" href="/staff/today"><Icon name="left" /> Back to Today</Link>
          <button type="button" className="sx-btn" onClick={() => decide(a.card, null)}>Undo</button>
        </div>
      </div>
    );
  return (
    <div className="sx-card sx-card-body po-approve">
      <div className="po-approve-h">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {a.photo && <img src={a.photo} alt="" />}
        <div>
          <p><b>{a.by}</b>{a.role ? `, ${a.role},` : ""} sent this for your approval · {a.kind.toLowerCase()}</p>
          {a.note && <p className="sx-hint">{by}’s note: “{a.note}”</p>}
          <p className="sx-hint">Approving puts it on {a.channels.join(", ").toLowerCase().replace(/, ([^,]*)$/, " and $1")}. Change anything below first if you like.</p>
        </div>
      </div>
      {back ? (
        <form className="sx-form po-approve-back" onSubmit={(ev) => { ev.preventDefault(); decide(a.card, "declined"); say(`Sent back to ${by}. Nothing went out.`); }}>
          <label>A note for {by}<textarea rows={2} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder={`What should ${by} change?`} /></label>
          <div className="pt-act">
            <button type="submit" className="sx-btn sx-btn-primary" disabled={!note.trim()}><Icon name="send" /> Send back to {by}</button>
            <button type="button" className="sx-btn" onClick={() => setBack(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="pt-act">
          <button type="button" className="sx-btn sx-btn-primary" onClick={() => { decide(a.card, "approved"); say(`Approved. ${by} is told.`); window.setTimeout(() => router.push("/staff/today"), 900); }}><Icon name="check" /> Approve</button>
          <button type="button" className="sx-btn" onClick={() => setBack(true)}>Send back</button>
        </div>
      )}
    </div>
  );
}
