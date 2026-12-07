"use client";

// Post → Photo: photos from a phone, one sentence, and the event they belong to. Photo consent is checked first: a
// photo showing someone with no consent on file is left out. Photos showing residents go to the activities director
// to approve unless you approve your own (the approval rules in Settings). Then it goes out like any other post: the
// event's gallery and the news block on the website, the families of residents in the photos, and the weekly digest.
// Shown in this browser only.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PhotoPostSetup, WentRow } from "@/data/staff/post";
import { Icon } from "../../Icon";
import { Auto } from "./Help";
import { WhereItWent } from "./WhereItWent";

const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export function PhotoPost({ setup, event: initialEvent }: { setup: PhotoPostSetup; /** Preselect the event ("id@date"). */ event?: string }) {
  const { kit, people, events, delivery } = setup;
  const [shots, setShots] = useState<Set<string>>(new Set());
  const [uploads, setUploads] = useState<{ url: string; name: string }[]>([]);
  const [line, setLine] = useState("");
  // From a link to one event: "id@date", or just the id (its latest date).
  const [ev, setEv] = useState(() => events.find((e) => e.id === initialEvent || e.id.startsWith(`${initialEvent}@`))?.id ?? events[0]?.id ?? "");
  const [done, setDone] = useState<{ n: number; waiting: boolean; rows: WentRow[]; title: string } | null>(null);
  const made = useRef<string[]>([]);
  useEffect(() => () => made.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const chosen = kit.presets.filter((p) => shots.has(p.k));
  // Photo consent first: a photo with anyone who hasn't consented is left out.
  const blocked = chosen.filter((p) => (people[p.k] ?? []).some((x) => !x.consent));
  const usable = chosen.filter((p) => !blocked.includes(p));
  const n = usable.length + uploads.length;
  const inThem = [...new Set(usable.flatMap((p) => (people[p.k] ?? []).map((x) => x.name)))];
  const event = events.find((e) => e.id === ev);
  // Photos may show residents: they go to the approver first unless you are the approver.
  const approval = !kit.isApprover;
  const families = inThem.filter((x) => kit.shares[x]).length;

  const toggle = (k: string) => setShots((s) => { const x = new Set(s); if (x.has(k)) x.delete(k); else x.add(k); return x; });
  const reset = () => { setShots(new Set()); setUploads([]); setLine(""); setDone(null); };

  const post = () => {
    if (!n || !line.trim() || !event) return;
    const rows: WentRow[] = [
      { k: "web", label: "Website", detail: `The ${event.title} gallery on the Photos page · the Recent news block on the home page${event.lantern ? " · first names only" : ""}` },
      { k: "text", label: "Texts", detail: families ? `${families} ${families === 1 ? "family" : "families"} of residents in the photos` : "No texts: nobody in the photos shares with family", off: !families },
      { k: "email", label: "Emails", detail: "In each family’s weekly email, not on its own", off: true },
      { k: "digest", label: "Digest", detail: `In the digest on ${delivery.digest}` },
      { k: "print", label: "Printed", detail: "Not printed", off: true },
    ];
    setDone({ n, waiting: approval, rows, title: event.title });
  };

  if (done) {
    return (
      <div className="po-done sx-card sx-card-body" role="status">
        <div className="po-done-h">
          <Icon name={done.waiting ? "clock" : "check"} />
          <div>
            <h2>{done.waiting ? `Sent to ${kit.approver.first} to approve` : `${done.n} photo${done.n === 1 ? "" : "s"} posted`}</h2>
            <p>{done.title} · “{line.trim()}”</p>
          </div>
        </div>
        <WhereItWent rows={done.rows} title={done.waiting ? `Where it goes once ${kit.approver.first} approves` : "Where it went"} />
        <div className="pt-act">
          <button type="button" className="sx-btn sx-btn-primary" onClick={reset}><Icon name="plus" /> Another photo post</button>
        </div>
      </div>
    );
  }

  return (
    <form className="sx-form pt-form sx-card sx-card-body po-photo" onSubmit={(e) => { e.preventDefault(); post(); }} aria-label="Photo post">
      <fieldset className="po-field">
        <legend className="sx-lbl">Photos</legend>
        <div className="pt-shots" role="group" aria-label="Choose photos">
          {kit.presets.map((x) => (
            <button key={x.k} type="button" aria-pressed={shots.has(x.k)} onClick={() => toggle(x.k)} aria-label={x.label}>
              <Image src={x.src} alt="" fill sizes="120px" />
              {shots.has(x.k) && <span className="po-tick"><Icon name="check" /></span>}
            </button>
          ))}
          {uploads.map((u) => (
            <button key={u.url} type="button" aria-pressed="true" aria-label={`Remove ${u.name}`} onClick={() => setUploads((xs) => xs.filter((x) => x !== u))}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            </button>
          ))}
          <label>
            <input type="file" accept="image/*" multiple onChange={(e) => { const add = [...(e.target.files ?? [])].map((f) => ({ url: URL.createObjectURL(f), name: f.name })); made.current.push(...add.map((x) => x.url)); setUploads((xs) => [...xs, ...add]); }} />
            <Icon name="upload" /> Take or choose
          </label>
        </div>
      </fieldset>

      {(chosen.length > 0 || uploads.length > 0) && (
        <div className="po-consent" role="status">
          <p><Icon name="check" /> <b>Photo consent checked</b></p>
          <ul>
            {usable.length > 0 && <li>{inThem.length ? `${andList(inThem)}: consent on file.` : "Nobody identifiable."}</li>}
            {blocked.map((p) => <li key={p.k} className="no">Left out: {p.label}. {andList((people[p.k] ?? []).filter((x) => !x.consent).map((x) => x.name))} {(people[p.k] ?? []).filter((x) => !x.consent).length === 1 ? "has" : "have"} no photo consent on file.</li>)}
            {uploads.length > 0 && <li>Your own photos are checked against photo consent before anyone sees them.</li>}
          </ul>
        </div>
      )}

      <label>
        One sentence
        <input value={line} onChange={(e) => setLine(e.target.value)} placeholder="Pumpkin carving in the courtyard: Harold’s owl won the vote." maxLength={160} />
      </label>

      <label>
        Which event
        <select value={ev} onChange={(e) => setEv(e.target.value)}>
          {events.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
        </select>
      </label>

      <div className="pt-submit">
        <Auto summary={approval ? `To ${kit.approver.first} first · then gallery, families and the digest` : "Gallery, families and the digest"}>
          <ul>
            {approval && <li>Photos showing residents go to {kit.approver.first} to approve first.</li>}
            <li>The event’s gallery on the website{event?.lantern ? ", first names only" : ""}, and the Recent news block.</li>
            <li>A text to the families of residents in the photos who share with family.</li>
            <li>The digest on {delivery.digest}.</li>
          </ul>
        </Auto>
        <button type="submit" className="sx-btn sx-btn-primary sx-btn-lg" disabled={!n || !line.trim() || !event}>
          <Icon name="send" /> {approval ? `Send to ${kit.approver.first}` : n ? `Post ${n} photo${n === 1 ? "" : "s"}` : "Post photos"}
        </button>
      </div>
    </form>
  );
}
