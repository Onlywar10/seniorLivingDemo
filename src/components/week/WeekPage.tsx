"use client";

// A resident's week: the action page behind the link in their Sunday text. A plain list of the week's activities, each
// with its time: the ones picked for them first (whatever the day), then everything else a day at a time. Each opens
// to show where, the description, what happens during it, and an "I'll go" button that books them straight away.
// When it's full the button is greyed out and says so. The same page is shown on Post as a preview, with the new
// event in it.
// Two more views of the same cards (alpha's resident action pages): "today" is Your week with today at the top (what's
// on today, then what they're signed up for the rest of the week) and a link to Sign up; "signup" is the Sign up page,
// this week's activities a day at a time, each with I'll go and I can't make it after all.
import Link from "next/link";
import { addDays, dayName, fmtRange, fmtTime, fromIso, iso, longDate, shortDate } from "@/lib/clock";
import type { PlanStep } from "@/lib/eventPlan";
import { Icon } from "../Icon";
import { useHidden } from "../demo/DemoMode";
import "./week.css";

export interface WeekItem {
  key: string; date: string; start: number; end?: number; title: string; room: string; desc?: string;
  /** What happens, step by step. */
  plan: PlanStep[];
  cap?: number; taken?: number;
  /** The resident's interests it matches (empty: not picked for them). */
  picked: string[];
  going: boolean;
  /** Just added on Post (the preview marks it). */
  isNew?: boolean;
}

export type WeekView = "week" | "today" | "signup";

export function WeekPage({ brand, first, weekFrom, todayIso, nowMin = -1, items, onGo, onCancel, phone, openKey, preview = false, view = "week", signUpHref, weekHref }: {
  brand: string; first: string; weekFrom: string; todayIso: string; nowMin?: number; items: WeekItem[];
  onGo: (x: WeekItem) => void; onCancel: (x: WeekItem) => void; phone?: string;
  /** Open this one to begin with (the new event, in Post's preview). */
  openKey?: string; preview?: boolean;
  /** "week": the whole week, picks first. "today": today first, then their sign-ups. "signup": the Sign up page. */
  view?: WeekView;
  /** The resident's Sign up page (from "today"), and their Your week page (back, from "signup"). */
  signUpHref?: string; weekHref?: string;
}) {
  const from = fromIso(weekFrom);
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(from, i))).filter((d) => d >= todayIso);
  const left = (x: WeekItem) => x.date > todayIso || (x.date === todayIso && (nowMin < 0 || (x.end ?? x.start + 60) > nowMin));
  const shown = items.filter(left).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  // The ones picked for them come first, whatever day they're on; everything else follows a day at a time.
  // Alpha (demo control): nothing is picked out by interest, so the week is one list a day at a time.
  const noPicks = useHidden("week.pickedForYou");
  const picksOf = (x: WeekItem) => (noPicks ? [] : x.picked);
  const picked = shown.filter((x) => picksOf(x).length > 0);
  const rest = shown.filter((x) => picksOf(x).length === 0);
  const going = shown.filter((x) => x.going).length;
  const dayLabel = (d: string) => (d === todayIso ? "Today" : dayName(fromIso(d)));
  // Alpha (demo control): no seat limits or waitlists. Every activity can be signed up for and cancelled.
  const noSeats = useHidden("week.seats");

  const card = (x: WeekItem, withDay: boolean) => {
    const cap = noSeats ? undefined : x.cap;
    const full = cap !== undefined && (x.taken ?? 0) >= cap && !x.going;
    const seats = cap !== undefined ? Math.max(0, cap - (x.taken ?? 0)) : undefined;
    return (
      <li key={x.key} className={`wk-item${picksOf(x).length ? " is-pick" : ""}${x.going ? " is-going" : ""}${full ? " is-full" : ""}${x.isNew ? " is-new" : ""}`}>
        <details open={x.key === openKey || undefined}>
          <summary>
            <span className="wk-main">
              <span className="wk-time">{withDay ? `${dayLabel(x.date)} · ` : ""}{fmtRange(x.start, x.end)}</span>
              <span className="wk-name">{x.title}</span>
            </span>
            <span className="wk-tags">
              {x.isNew && <span className="wk-tag wk-tag-new">New</span>}
              {x.going ? <span className="wk-tag wk-tag-go"><Icon name="check" /> Going</span> : full ? <span className="wk-tag wk-tag-full">Full</span> : null}
            </span>
            <Icon name="chev" />
          </summary>
          <div className="wk-more">
            <p className="wk-when"><Icon name="clock" /> {dayLabel(x.date)}, {shortDate(fromIso(x.date))} · {fmtRange(x.start, x.end)}{x.room ? <> · {x.room}</> : null}</p>
            {x.desc && <p className="wk-desc">{x.desc}</p>}
            {x.plan.length > 0 && (
              <div className="wk-plan">
                <h3>What you’ll do</h3>
                <ol>
                  {x.plan.map((s, i) => <li key={i}><time>{fmtTime(s.at)}</time><span>{s.what}</span></li>)}
                </ol>
              </div>
            )}
            {picksOf(x).length > 0 && <p className="wk-why"><Icon name="star" /> Picked for you because you enjoy {x.picked.map((i) => i.toLowerCase()).join(" and ")}.</p>}
            {cap !== undefined && <p className="wk-seats">{full ? `Full: all ${cap} seats are taken.` : x.going ? "Your seat is saved." : `${seats} of ${cap} seats left.`}</p>}
            {x.going ? (
              <div className="wk-act">
                <span className="wk-done"><Icon name="check" /> You’re going</span>
                <button type="button" className="wk-link" onClick={() => onCancel(x)}>I can’t make it after all</button>
              </div>
            ) : (
              <div className="wk-act">
                <button type="button" className="wk-go" disabled={full} onClick={() => onGo(x)}>{full ? "Full" : "I’ll go"}</button>
                {full && <span className="wk-hint">Ask at the front desk to join the waitlist.</span>}
              </div>
            )}
          </div>
        </details>
      </li>
    );
  };

  const foot = (
    <footer className="wk-foot">
      <p>Questions? Call the front desk{phone ? <> at <b>{phone}</b></> : null}, or reply to our text.</p>
      <p className="wk-small">This link is just for you. No password needed.</p>
    </footer>
  );
  const byDay = (list: WeekItem[]) =>
    days.map((d) => {
      const on = list.filter((x) => x.date === d);
      if (!on.length) return null;
      return (
        <section key={d} className="wk-day">
          <h2>{dayLabel(d)} <small>{shortDate(fromIso(d))}</small></h2>
          <ul className="wk-list">{on.map((x) => card(x, false))}</ul>
        </section>
      );
    });

  // Your week, today first: what's on today (whether or not they're going), then what they're signed up for after
  // today, then the way to sign up for more.
  if (view === "today") {
    const todays = shown.filter((x) => x.date === todayIso);
    const later = shown.filter((x) => x.date > todayIso && x.going);
    return (
      <div className={`wk wk-today${preview ? " wk-preview" : ""}`}>
        <header className="wk-head">
          <p className="wk-brand">{brand}</p>
          <h1>Your week, {first}</h1>
          <p className="wk-sub">Here’s your day, and what you’re signed up for this week. Tap an activity to see what happens.</p>
          {going > 0 && <p className="wk-sum"><span className="wk-sum-go"><Icon name="check" /> You’re going to {going}</span></p>}
        </header>

        <section className="wk-day wk-now">
          <h2>Today <small>{longDate(fromIso(todayIso))}</small></h2>
          {todays.length ? <ul className="wk-list">{todays.map((x) => card(x, false))}</ul> : <p className="wk-empty">Nothing else is on today.</p>}
        </section>

        <section className="wk-day wk-mine">
          <h2>The rest of your week</h2>
          {later.length ? <ul className="wk-list">{later.map((x) => card(x, true))}</ul> : <p className="wk-empty">You haven’t signed up for anything else this week yet.</p>}
        </section>

        {signUpHref && (
          <p className="wk-cta">
            <Link className="wk-go" href={signUpHref}>Sign up for something</Link>
            <span>Everything on this week, with <b>I’ll go</b> on each.</span>
          </p>
        )}
        {foot}
      </div>
    );
  }

  // The Sign up page: this week's activities, a day at a time, each with I'll go (or I can't make it after all).
  if (view === "signup") {
    return (
      <div className={`wk wk-signup${preview ? " wk-preview" : ""}`}>
        <header className="wk-head">
          {weekHref && <Link className="wk-back" href={weekHref}><Icon name="left" /> Your week</Link>}
          <p className="wk-brand">{brand}</p>
          <h1>Sign up, {first}</h1>
          <p className="wk-sub">What’s on from today to {shortDate(addDays(from, 6))}. Tap an activity to see what happens, then tap <b>I’ll go</b>. Changed your mind? Tap <b>I can’t make it after all</b>.</p>
          {going > 0 && <p className="wk-sum"><span className="wk-sum-go"><Icon name="check" /> You’re going to {going}</span></p>}
        </header>
        {byDay(shown)}
        {shown.length === 0 && <p className="wk-empty">Nothing else is on this week.</p>}
        {weekHref && <p className="wk-cta"><Link className="wk-link" href={weekHref}>Back to your week</Link></p>}
        {foot}
      </div>
    );
  }

  return (
    <div className={`wk${preview ? " wk-preview" : ""}`}>
      <header className="wk-head">
        <p className="wk-brand">{brand}</p>
        <h1>Your week, {first}</h1>
        <p className="wk-sub">{shortDate(from)} – {shortDate(addDays(from, 6))}. Tap an activity to see what happens, and tap <b>I’ll go</b> to save your place.</p>
        {going > 0 && <p className="wk-sum"><span className="wk-sum-go"><Icon name="check" /> You’re going to {going}</span></p>}
      </header>

      {picked.length > 0 && (
        <section className="wk-day wk-picks">
          <h2><Icon name="star" /> Picked for you</h2>
          <ul className="wk-list">{picked.map((x) => card(x, true))}</ul>
        </section>
      )}

      {picked.length > 0 && rest.length > 0 && <h2 className="wk-rest-h">Everything else this week</h2>}
      {days.map((d) => {
        const list = rest.filter((x) => x.date === d);
        if (!list.length) return null;
        return (
          <section key={d} className="wk-day">
            <h2>{dayLabel(d)} <small>{shortDate(fromIso(d))}</small></h2>
            <ul className="wk-list">{list.map((x) => card(x, false))}</ul>
          </section>
        );
      })}
      {shown.length === 0 && <p className="wk-empty">Nothing else is on this week.</p>}

      <footer className="wk-foot">
        <p>Questions? Call the front desk{phone ? <> at <b>{phone}</b></> : null}, or reply to our text.</p>
        <p className="wk-small">This link is just for you. No password needed.</p>
      </footer>
    </div>
  );
}
