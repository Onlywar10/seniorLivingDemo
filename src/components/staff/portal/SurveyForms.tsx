"use client";

// Alpha: surveys run in Google Forms. The community's form links, each with its replies so far, and a short results
// summary. No builder, no survey pages of our own: making and changing a form happens in Google Forms.
import { useState } from "react";
import { Icon } from "../../Icon";
import { say } from "../store";
import { Badge, Card } from "../ui";
import type { SurveyRow } from "./SurveyList";

export interface FormRow extends SurveyRow { link: string }

export function SurveyForms({ rows, community }: { rows: FormRow[]; community: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const live = rows.filter((r) => r.status !== "closed");
  const past = rows.filter((r) => r.status === "closed");
  const sent = rows.reduce((n, r) => n + r.sendsTo, 0);
  const answered = rows.reduce((n, r) => n + r.answered, 0);
  const copy = (r: FormRow) => {
    navigator.clipboard?.writeText(r.link).catch(() => {});
    setCopied(r.id);
    say(`Link to “${r.title}” copied. Paste it into a post, a text or the newsletter.`);
  };
  const row = (r: FormRow) => (
    <li key={r.id} className="sx-card su-row">
      <div>
        <h3>{r.title}</h3>
        <p>{r.audience} · {r.when}</p>
        <small>{r.owner}{r.anonymous ? " · anonymous" : ""} · <span className="su-form-link">{r.link.replace(/^https:\/\//, "")}</span></small>
      </div>
      <div className="su-row-n">
        {r.sendsTo > 0 ? <><b>{r.rate}%</b><small>{r.answered} of {r.sendsTo} answered</small></> : <small>No replies yet</small>}
        {r.avg && <small>{r.avg}{r.trend ? ` · ${r.trend}` : ""}</small>}
      </div>
      <div className="su-row-a">
        <Badge tone={r.status === "closed" ? "neutral" : "good"}>{r.status === "closed" ? "Closed" : "Open"}</Badge>
        <button type="button" className="sx-btn sx-btn-sm" onClick={() => copy(r)}><Icon name={copied === r.id ? "check" : "link"} /> {copied === r.id ? "Copied" : "Copy link"}</button>
        <button type="button" className="sx-btn sx-btn-sm sx-btn-quiet" onClick={() => say(`Opening “${r.title}” in Google Forms.`)}><Icon name="list" /> Responses</button>
      </div>
    </li>
  );
  return (
    <div className="su-home">
      <Card title="Results summary" sub={`Every Google Form at ${community}`}>
        <ul className="su-sum">
          <li><b>{live.length}</b><small>open now</small></li>
          <li><b>{answered}</b><small>answers in all</small></li>
          <li><b>{sent ? Math.round((answered / sent) * 100) : 0}%</b><small>replied, across every form</small></li>
        </ul>
      </Card>
      <section aria-labelledby="su-run-h">
        <h2 id="su-run-h" className="su-h">Open forms</h2>
        <ul className="su-rows">{live.map(row)}</ul>
        {!live.length && <p className="sx-hint">No forms open.</p>}
      </section>
      {past.length > 0 && (
        <section aria-labelledby="su-past-h">
          <h2 id="su-past-h" className="su-h">Closed</h2>
          <ul className="su-rows">{past.map(row)}</ul>
        </section>
      )}
    </div>
  );
}
